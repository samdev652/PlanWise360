import { redirect } from "next/navigation";

export default function LegacyGoalDetailRedirect({ params }: { params: { id: string } }) {
  redirect(`/dashboard/goals/${params.id}`);
}
