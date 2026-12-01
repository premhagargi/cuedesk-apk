/**
 * SINGLE SOURCE OF TRUTH FOR CANDIDATE RESUME & PROJECT CONTEXT
 * -------------------------------------------------------------
 * Swap this single file whenever preparing for a different interview.
 * Shared across both Frontend (App.tsx, ResumeSidebar.tsx) and Backend (cerebrasService.js, groqService.js).
 */

export const DEFAULT_CANDIDATE_PROFILE = {
  role: 'Full-Stack Engineer (3+ yrs exp · Angular, Node.js, NestJS, TypeScript, AWS)',
  techStack:
    'TypeScript, JavaScript (ES6+), HTML5, CSS3, SQL, Angular, Vue.js, NgRx, RxJS, Angular Material, Tailwind CSS, Node.js, NestJS, Express, RESTful APIs, WebSockets, JWT / OTP Auth, PostgreSQL, MySQL, Redis, Kafka, RabbitMQ, AWS RDS, AWS SQS, Prisma, AWS (EC2, S3, Lambda, SQS, RDS, CloudFront, ECS), Docker, GitHub Actions CI/CD, TDD, SOLID',
  projects: `CANDIDATE: Prem Hagaragi | Full-Stack Engineer (3+ years building Angular frontends, Node.js backends & AWS-hosted data-integrated platforms) | B.E. Computer Science, Gogte Institute of Technology, Belagavi (CGPA 7.47/10) | Certifications: AWS Certified Cloud Practitioner, Micro Frontend Architecture (LinkedIn Learning)

1. Minsyst Consulting Pvt Ltd — Associate Consultant (Aug 2023 – May 2026)
- Client / Environment: Enterprise application development and integrations for the Aditya Birla Group around an Oracle PeopleSoft environment (employee information management, organizational data, operational business workflows, visualization dashboards, and reporting).
- Frontend (Angular): Built and maintained Angular frontend applications, translating user and business requirements into dashboard and workflow features; contributed to 20% higher engagement and 15% improved retention.
- Backend & Architecture (Node.js): Primary Node.js + TypeScript + Express developer building 12+ REST APIs with strict layered architecture: routes -> controllers (HTTP req/res) -> services (business logic & validation) -> repositories (database interactions). Implemented request validation, JWT/auth, centralized exception handling, and automated tests covering 75% of critical backend functionality (improved API response times by 30%).
- Databases & Caching: PostgreSQL and MySQL on AWS RDS (joins, filtering, aggregations). Tuned queries via indexing/analysis and added Redis caching, reducing data overhead by 25%.
- Integrations & Async Pipelines: Integrated Oracle PeopleSoft data sources, SQL databases, and AWS S3 for data processing and file management. Integrated Apache Kafka and AWS SQS into backend event pipelines to decouple background workflows and maintain reliable data flow across distributed services.
- Deployment & Practices: Supported Docker and CI/CD deployments to AWS (EC2, S3, ECS); collaborated with stakeholders in Agile/Scrum sprints.

2. LTIMindtree — Senior Full-Stack Engineer, Chubb India Offshore AI Squad (Aug 2026 – Oct 2026)
- Short, recent squad engagement aligned with the Chubb AI engineering squad.
- Worked within an enterprise Angular frontend and Node.js (NestJS) microservice environment deployed on AWS EC2 for Chubb.
- Collaborated with AI Architects, QEs, and BAs on squad delivery, Kafka-integrated data pipelines, and CI/CD-driven deployment processes.
- Applied Node.js-based service patterns and AWS Lambda-driven, AI-assisted engineering workflows aligned with enterprise development standards.

3. Selected Projects
- FloodGate (Distributed Rate Limiter, npm package): Published a Node.js package implementing sliding-window and token-bucket algorithms with atomic Redis Lua scripts for high-concurrency workloads; built with TDD.
- Market Map Maker (Interactive Visualization Platform): Full-stack open-source platform with a drag-and-drop canvas built in Angular with RxJS-based state management; applied SOLID principles and dependency injection for a maintainable, state-synchronized architecture.`
}

export function formatCandidateContext(profile = DEFAULT_CANDIDATE_PROFILE) {
  const parts = []
  if (profile.role?.trim()) parts.push(`Target Role / Experience: ${profile.role.trim()}`)
  if (profile.techStack?.trim()) parts.push(`Primary Tech Stack: ${profile.techStack.trim()}`)
  if (profile.projects?.trim()) parts.push(`Key Projects, Challenges & Architecture:\n${profile.projects.trim()}`)
  return parts.join('\n\n')
}

export const DEFAULT_CANDIDATE_CONTEXT = formatCandidateContext(DEFAULT_CANDIDATE_PROFILE)
