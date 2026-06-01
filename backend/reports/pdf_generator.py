from io import BytesIO
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from datetime import datetime


def generate_report_pdf(report):
    """Generate a PDF from a Report object"""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.5*inch, bottomMargin=0.5*inch)
    elements = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#1a1a1a'),
        spaceAfter=12,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#333333'),
        spaceAfter=8,
        spaceBefore=12,
        fontName='Helvetica-Bold'
    )
    
    body_style = ParagraphStyle(
        'CustomBody',
        parent=styles['BodyText'],
        fontSize=11,
        alignment=TA_LEFT,
        spaceAfter=8,
        leading=14
    )
    
    # Title
    title = Paragraph(f"{report.period_type} Productivity Report", title_style)
    elements.append(title)
    
    # Metadata
    period_text = f"Period: {report.period_start.strftime('%B %d, %Y')} - {report.period_end.strftime('%B %d, %Y')}"
    generated_text = f"Generated: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}"
    
    metadata_style = ParagraphStyle(
        'Metadata',
        parent=styles['Normal'],
        fontSize=9,
        textColor=colors.HexColor('#666666'),
        alignment=TA_CENTER,
        spaceAfter=4
    )
    
    elements.append(Paragraph(period_text, metadata_style))
    elements.append(Paragraph(generated_text, metadata_style))
    elements.append(Spacer(1, 0.3*inch))
    
    # Key Statistics Section
    elements.append(Paragraph("Key Statistics", heading_style))
    
    stats = report.stats_json
    stats_data = [
        ["Metric", "Value"],
        ["Tasks Created", str(stats.get('activity', {}).get('tasks_created', 0))],
        ["Tasks Completed", str(stats.get('activity', {}).get('tasks_completed', 0))],
        ["Task Completion Rate", f"{stats.get('activity', {}).get('task_completion_rate', 0)}%"],
        ["Overdue Tasks", str(stats.get('activity', {}).get('overdue_tasks', 0))],
        ["Events Logged", str(stats.get('activity', {}).get('events_logged', 0))],
        ["Diary Entries", str(stats.get('activity', {}).get('diary_entries', 0))],
        ["Goal Updates", str(stats.get('activity', {}).get('goal_updates', 0))],
        ["AI Suggestions", str(stats.get('activity', {}).get('ai_suggestions', 0))],
        ["Top Task Category", stats.get('tasks', {}).get('top_category', 'N/A')],
        ["Top Event Type", stats.get('schedule', {}).get('top_event_type', 'N/A')],
        ["Goal Summary", stats.get('goals', {}).get('goal_summary', 'N/A')],
        ["Average Mood", str(stats.get('diary', {}).get('average_mood', 'N/A'))],
        ["Most Active Day", stats.get('interaction', {}).get('best_day', 'N/A')],
    ]
    
    stats_table = Table(stats_data, colWidths=[2.5*inch, 2.5*inch])
    stats_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#007AFF')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f5f5f5')),
        ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#cccccc')),
        ('FONTSIZE', (0, 1), (-1, -1), 10),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f5f5f5')]),
    ]))
    
    elements.append(stats_table)
    elements.append(Spacer(1, 0.3*inch))
    
    # AI Narrative Section
    if report.ai_narrative:
        elements.append(Paragraph("AI-Powered Insights", heading_style))
        narrative = Paragraph(report.ai_narrative, body_style)
        elements.append(narrative)
        elements.append(Spacer(1, 0.2*inch))
    
    # Footer
    elements.append(Spacer(1, 0.3*inch))
    footer_style = ParagraphStyle(
        'Footer',
        parent=styles['Normal'],
        fontSize=8,
        textColor=colors.HexColor('#999999'),
        alignment=TA_CENTER,
    )
    elements.append(Paragraph("Planwise360 - Your AI-Powered Productivity Assistant", footer_style))
    
    # Build PDF
    doc.build(elements)
    buffer.seek(0)
    return buffer
