import { QuestionnaireForm } from "@/features/portal/components/questionnaire-form";
import { getPortalData } from "@/features/portal/server/portal-service";

export default async function QuestionnairePage() {
  const { questionnaire } = await getPortalData("/portal/questionnaire");
  return <div className="portal-page"><header className="portal-page-head"><div><span className="portal-eyebrow">Planning</span><h1>Questionnaire</h1></div></header><QuestionnaireForm questionnaire={questionnaire} /></div>;
}
