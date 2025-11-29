import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createClient();
  const { id } = await params;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: task } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", id)
    .single();

  if (!task) {
    return <div>Task not found</div>;
  }

  const { data: evaluations } = await createAdminClient()
    .from("evaluations")
    .select("*")
    .eq("task_id", id)
    .limit(1)

  const evaluation = evaluations?.[0]

  const { data: payment } = await supabase
    .from("payments")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "succeeded")
    .single(); // Simplified check, ideally check if payment is for this specific report or subscription

  const isUnlocked = !!payment;

  // Trigger evaluation if not exists and not pending (client side trigger is better, but for simplicity)
  // Actually, let's add a client component to trigger it if status is pending.

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-indigo-600 hover:text-indigo-500"
          >
            &larr; Back to Dashboard
          </Link>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Task Content
            </h3>
          </div>
          <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
            <dl className="sm:divide-y sm:divide-gray-200">
              <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-3 whitespace-pre-wrap font-mono bg-gray-50 p-4 rounded">
                  {task.content}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {evaluation ? (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {evaluation.score !== null
                  ? "Evaluation Report"
                  : "AI Response"}
              </h3>
              {evaluation.score !== null && (
                <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  Score: {evaluation.score}/100
                </span>
              )}
            </div>
            <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
              <div className="p-6">
                {evaluation.score !== null ? (
                  <>
                    <h4 className="text-md font-bold text-green-700 mb-2">
                      Strengths
                    </h4>
                    <ul className="list-disc pl-5 mb-6 space-y-1">
                      {evaluation.strengths?.map((s: string, i: number) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>

                    <h4 className="text-md font-bold text-red-700 mb-2">
                      Improvements
                    </h4>
                    {isUnlocked ? (
                      <ul className="list-disc pl-5 space-y-1">
                        {evaluation.improvements?.map(
                          (s: string, i: number) => (
                            <li key={i}>{s}</li>
                          )
                        )}
                      </ul>
                    ) : (
                      <div className="bg-gray-100 p-6 text-center rounded-lg border-2 border-dashed border-gray-300">
                        <p className="text-gray-500 mb-4">
                          Unlock the full report to see detailed improvements
                          and code fixes.
                        </p>
                        <Link
                          href="/payment"
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          Unlock Now ($5)
                        </Link>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="prose prose-indigo text-gray-900">
                    {evaluation.strengths?.map((s: string, i: number) => (
                      <p key={i} className="whitespace-pre-wrap">
                        {s}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              Evaluating...
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Our AI is analyzing your code. This usually takes a few seconds.
            </p>
            <TriggerEvaluation taskId={id} />
          </div>
        )}
      </div>
    </div>
  );
}

// Client component to trigger evaluation
import TriggerEvaluation from "./trigger-evaluation";
