# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Existing React frontend built with Vite and JavaScript. Backend target: Python with FastAPI. SQLite for persistent application, scan, finding, risk, and report records. Ollama for supported local AI models.

## Users

Primary users are software developers, AI/ML engineers, application security testers, cybersecurity students, and researchers who build, test, or evaluate applications powered by Large Language Models (LLMs).

They need to assess the security of LLM-based applications, understand vulnerabilities and supporting evidence, take remediation actions, and verify fixes through retesting.

## Product Purpose

SENTINEL AI makes LLM application security testing easier to understand through a centralized assessment workflow. It supports configuring target applications, running authorized security scans, reviewing findings, assessing risk, receiving remediation guidance, retesting fixes, and producing reports.

## Positioning

SENTINEL AI is an integrated LLM security testing and vulnerability assessment platform rather than only a vulnerability dashboard. Its complete workflow is:

Configure -> Scan -> Analyze -> Assess Risk -> Recommend Fixes -> Retest -> Report.

The implementation should combine established security testing frameworks with customized analysis and risk assessment.

## Operating Context

The product operates as a responsive web dashboard for desktop and mobile browsers. Core working areas include target application management, security scanning, vulnerability findings, risk analytics, scan history, security reports, and settings.

Supported target application types include LLM chatbots, RAG applications, AI assistants, AI APIs, and other AI applications.

## Capabilities and Constraints

- Integrate Promptfoo and NVIDIA Garak for LLM security testing, supported by customized vulnerability detection and analysis.
- Assess prompt injection, jailbreak attempts, sensitive information disclosure, RAG poisoning, and other discovered vulnerability types.
- Store target application details, scan history, vulnerability findings, risk assessments, and reports in SQLite.
- Support locally running AI models through Ollama where applicable.
- Testing must be performed only on applications for which the user has authorization.
- Target application credentials, API keys, prompts, and scan results must be handled securely.
- Never expose secrets in the frontend, logs, or reports.
- Clearly distinguish sample/demo findings from actual scan results.
- Security reports must be readable, evidence-based, and suitable for printing or saving as PDF.

## Brand Commitments

- Name and established identity: SENTINEL AI.
- Maintain professional cybersecurity/SOC dashboard terminology and presentation.
- Use a premium dark visual interface with restrained violet, green, red, and amber accents.
- Avoid generic AI landing-page styling, excessive gradients, unnecessary animation, and decorative elements that reduce clarity.
- Preserve consistent cybersecurity terminology: LLM, prompt injection, jailbreak, sensitive information disclosure, RAG poisoning, vulnerability, severity, risk assessment, remediation, and retesting.

## Evidence on Hand

- Existing React/Vite frontend under `frontend/`, including target application, scanning, findings, analytics, history, report, and settings surfaces.
- Existing frontend copy and labels establish the application types and assessment workflow.
- Current interface includes a frontend preview and clearly marked demo request behavior.
- No real backend scan results, customer evidence, case studies, or real report data are confirmed.

## Product Principles

- Make authorized LLM security testing actionable end to end.
- Preserve evidence and traceability from test configuration through findings and remediation.
- Separate demonstrated frontend behavior from real security results.
- Keep dense security workflows scanable and understandable.
- Protect credentials and sensitive scan data by default.

## Accessibility & Inclusion

- Provide readable typography and sufficient color contrast.
- Use clear status indicators and understandable severity cues.
- Support keyboard-friendly interactions and responsive layouts.
- Provide understandable error messages.
