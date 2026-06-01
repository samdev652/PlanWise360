from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.http import FileResponse
from .models import Report, PeriodType
from .serializers import ReportSerializer
from .pdf_generator import generate_report_pdf
from notifications.models import NotificationType
from notifications.services import create_notification
from .services import build_report_context, generate_grounded_report_narrative

class ReportViewSet(viewsets.ModelViewSet):
    serializer_class = ReportSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Report.objects.filter(user=self.request.user)

    @action(detail=False, methods=['get'])
    def weekly(self, request):
        reports = self.get_queryset().filter(period_type=PeriodType.WEEKLY)
        serializer = self.get_serializer(reports, many=True)
        return Response({"status": "success", "data": serializer.data})

    @action(detail=False, methods=['get'])
    def monthly(self, request):
        reports = self.get_queryset().filter(period_type=PeriodType.MONTHLY)
        serializer = self.get_serializer(reports, many=True)
        return Response({"status": "success", "data": serializer.data})

    @action(detail=False, methods=['post'])
    def generate(self, request):
        user = request.user
        period_type = request.data.get('period_type', PeriodType.WEEKLY)
        start_date, end_date, report_context = build_report_context(user, period_type)
        ai_narrative = generate_grounded_report_narrative(report_context)
            
        report = Report.objects.create(
            user=user,
            period_type=period_type,
            period_start=start_date,
            period_end=end_date,
            stats_json=report_context,
            ai_narrative=ai_narrative
        )

        period_name = "the past week" if period_type == PeriodType.WEEKLY else "the past month"
        create_notification(
            recipient=user,
            title="Report ready",
            body=f"Your {period_name} productivity report is ready to view and download.",
            notification_type=NotificationType.REPORT_READY,
            action_url="/notifications",
        )
        
        return Response({"status": "success", "data": self.get_serializer(report).data})

    @action(detail=True, methods=['get'], url_path='export-pdf')
    def export_pdf(self, request, pk=None):
        """Export a report as PDF"""
        report = self.get_object()
        pdf_buffer = generate_report_pdf(report)
        
        filename = f"report_{report.period_type.lower()}_{report.period_start}.pdf"
        
        response = FileResponse(
            pdf_buffer,
            as_attachment=True,
            filename=filename,
            content_type='application/pdf'
        )
        return response
