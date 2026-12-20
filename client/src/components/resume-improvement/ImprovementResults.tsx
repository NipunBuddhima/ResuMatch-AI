import { useState } from "react";

import type {
  ImprovementResult,
} from "../../types/resumeImprovement.types";

interface Props {
  result: ImprovementResult;
}

const CopyButton = ({ value }: { value: string }) => {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);

      setCopied(true);
      setError("");

    } catch {
      setCopied(false);

      setError(
        "Unable to copy automatically. Select and copy the text manually."
      );
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleCopy}
        className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
      >
        {copied
          ? "Copied!"
          : "Copy Improved Text"}
      </button>

      {error && (
        <p className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

const AdviceList = ({
  title,
  items,
}: {
  title: string;
  items: string[];
}) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">

      <h3 className="font-semibold text-slate-900">
        {title}
      </h3>

      <ul className="mt-4 space-y-3">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex gap-3 rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-700"
          >
            <span className="font-semibold text-primary-600">
              {index + 1}.
            </span>

            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

const ImprovementResults = ({ result }: Props) => {
  if (result.kind === "keywords") {
    return (
      <div className="space-y-6">

        <section className="rounded-2xl border border-slate-200 bg-white p-6">

          <h2 className="text-lg font-semibold text-slate-900">
            Job Keyword Suggestions
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Keywords identified by comparing the job description
            with your existing resume content.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">

            <div className="rounded-xl border border-green-200 bg-green-50 p-5">

              <h3 className="font-semibold text-green-800">
                Existing Keywords
                ({result.matchedKeywords.length})
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {result.matchedKeywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="rounded-full bg-white px-3 py-1 text-sm text-green-700"
                  >
                    {keyword}
                  </span>
                ))}

                {result.matchedKeywords.length === 0 && (
                  <p className="text-sm text-green-700">
                    No matches identified.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">

              <h3 className="font-semibold text-amber-800">
                Keywords Not Found
                ({result.missingKeywords.length})
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {result.missingKeywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="rounded-full bg-white px-3 py-1 text-sm text-amber-800"
                  >
                    {keyword}
                  </span>
                ))}

                {result.missingKeywords.length === 0 && (
                  <p className="text-sm text-green-700">
                    All extracted keywords were identified.
                  </p>
                )}
              </div>
            </div>
          </div>

          <p className="mt-5 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            Include missing keywords only if you genuinely
            have the relevant skills or experience.
          </p>
        </section>

        <AdviceList
          title="Improvement Suggestions"
          items={result.recommendations}
        />

        <p className="text-xs text-slate-500">
          AI model: {result.model}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Before and After */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-semibold text-slate-900">
          Resume Improvement Result
        </h2>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">

            <h3 className="font-semibold text-slate-700">
              Original Content
            </h3>

            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
              {result.originalText}
            </p>

            <p className="mt-4 text-xs text-slate-500">
              {result.originalText.length} characters
            </p>
          </div>

          <div className="rounded-xl border border-green-200 bg-green-50 p-5">

            <h3 className="font-semibold text-green-800">
              AI Improved Content
            </h3>

            <textarea
              readOnly
              value={result.rewrittenText}
              rows={7}
              onFocus={(event) => event.target.select()}
              aria-label="AI improved content"
              className="mt-4 w-full resize-y rounded-lg border border-green-200 bg-white p-3 text-sm leading-7 text-slate-800 outline-none"
            />

            <p className="mb-4 mt-2 text-xs text-slate-500">
              {result.rewrittenText.length} characters
            </p>

            <CopyButton value={result.rewrittenText} />
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Review the improved content before adding it
          to your CV. AI-generated wording may contain
          inaccuracies.
        </div>
      </section>

      {/* Supporting evidence */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <h3 className="font-semibold text-slate-900">
          Source Evidence
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Excerpts selected from the original content.
        </p>

        <div className="mt-4 space-y-3">
          {result.sourceEvidence.map((evidence, index) => (
            <blockquote
              key={index}
              className="border-l-4 border-primary-500 bg-primary-50 p-3 text-sm text-slate-700"
            >
              {evidence}
            </blockquote>
          ))}
        </div>
      </section>

      <AdviceList
        title="Improvement Tips"
        items={result.improvementTips}
      />

      <AdviceList
        title="Questions to Strengthen Your CV"
        items={result.followUpQuestions}
      />

      <p className="text-xs text-slate-500">
        AI model: {result.model}
      </p>
    </div>
  );
};

export default ImprovementResults;