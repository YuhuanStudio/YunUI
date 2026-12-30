"use client";

import { MarkdownRendererDemo } from "@/components/docs/late-demos";
import { useTranslations } from "next-intl";
import { Button } from "yunui";
import { CalloutBlock, CodeBlock as ContentCodeBlock, ContentImage, MathRenderer, MermaidDiagram } from "yunui/content";
import { Demo, Section } from "./parts";


export function ContentSection() {
  const t = useTranslations("showcase");
  return (
      <Section
        id="content"
        title={t("content.title")}
        description={t("content.description")}
      >
        <Demo id="markdownrenderer" title={t("demos.markdownRenderer.title")} description={t("demos.markdownRenderer.description")}>
          <MarkdownRendererDemo />
        </Demo>
        <Demo id="codeblock" title={t("demos.contentCodeBlock.title")} description={t("demos.contentCodeBlock.description")}>
          <div className="w-full max-w-xl text-left">
            <ContentCodeBlock language="tsx" filename="button.tsx" showLineNumbers highlightLines={[2]}>{`export function Button({ label }: { label: string }) {
  return <button className="btn btn-primary">{label}</button>;
}`}</ContentCodeBlock>
          </div>
        </Demo>
        <Demo id="calloutblock" title={t("demos.calloutBlock.title")} description={t("demos.calloutBlock.description")}>
          <div className="w-full max-w-xl text-left space-y-3">
            <CalloutBlock type="note">Useful information the user should know.</CalloutBlock>
            <CalloutBlock type="tip">A helpful suggestion for doing things better.</CalloutBlock>
            <CalloutBlock type="warning">Urgent info that needs immediate attention.</CalloutBlock>
            <CalloutBlock type="success" title="Deployed">The operation completed successfully.</CalloutBlock>
          </div>
        </Demo>
        <Demo id="mathrenderer" title={t("demos.mathRenderer.title")} description={t("demos.mathRenderer.description")}>
          <div className="w-full max-w-xl text-left space-y-4">
            <p>
              Inline: the quadratic formula is <MathRenderer math="x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}" /> for <MathRenderer math="ax^2 + bx + c = 0" />.
            </p>
            <MathRenderer block math="\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}" />
          </div>
        </Demo>
        <Demo id="mermaiddiagram" title={t("demos.mermaidDiagram.title")} description={t("demos.mermaidDiagram.description")}>
          <div className="w-full max-w-xl">
            <MermaidDiagram intrinsicSize={{ width: 610, height: 407 }} chart={`sequenceDiagram
  participant U as User
  participant A as App
  participant M as Model
  U->>A: Prompt
  A->>M: Request
  M-->>A: Stream tokens
  A-->>U: Rendered markdown`} />
          </div>
        </Demo>
        <Demo id="contentimage" title={t("demos.contentImage.title")} description={t("demos.contentImage.description")}>
          <div className="w-full max-w-md">
            <ContentImage
              src="/sample-scene.svg"
              width={1200}
              height={800}
              alt="Stylized night landscape with a full moon over mountain ridges"
            />
          </div>
        </Demo>
      </Section>
  );
}
