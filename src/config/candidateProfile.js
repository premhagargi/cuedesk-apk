/**
 * SINGLE SOURCE OF TRUTH FOR CANDIDATE RESUME & PROJECT CONTEXT
 * -------------------------------------------------------------
 * Swap this single file whenever preparing for a different interview.
 * Shared across both Frontend (App.tsx, ResumeSidebar.tsx) and Backend (cerebrasService.js, groqService.js).
 */

export const DEFAULT_CANDIDATE_PROFILE = {
  role: 'Senior Backend / Full-Stack Engineer (3+ yrs exp · Node.js, TypeScript, AWS, Microservices)',
  techStack:
    'TypeScript, JavaScript (ES6+), Node.js, Express, RESTful APIs, Microservices, PostgreSQL, MySQL, Redis, Kafka, RabbitMQ, AWS (EC2, RDS, S3, Lambda, SQS, ECS, CloudFront), Docker, GitHub Actions CI/CD, React.js, Next.js, Zustand, React Query, Tailwind CSS, WebSockets, JWT / OTP Auth, TDD, SOLID',
  projects: `CANDIDATE: Prem Hagaragi | Senior Backend / Full-Stack Engineer (3+ years experience) | B.E. Computer Science (CGPA 7.47/10) | AWS Certified Cloud Practitioner

1. Minsyst Consulting Pvt Ltd — Associate Consultant (Aug 2023 – May 2026)
- Client / Environment: Enterprise application development and integrations for the Aditya Birla Group around an Oracle PeopleSoft environment (employee information management, organizational data, operational business workflows, data retrieval, and reporting).
- Architecture & Backend: Primary Node.js + TypeScript + Express developer building 12+ REST APIs with strict layered architecture: routes -> controllers (HTTP req/res) -> services (business logic & validation) -> repositories (database interactions). Implemented request validation, authentication, centralized error handling, and automated tests covering ~75% of critical backend flows.
- Databases & Performance: PostgreSQL and MySQL on AWS RDS (joins, filtering, aggregations). Tuned frequent/slow queries via indexing and query analysis, plus Redis caching for frequently accessed data—reducing data overhead by 25% and improving API response times by 30%.
- Enterprise Integrations & Async Processing: Integrated Oracle PeopleSoft enterprise data sources, SQL databases, and AWS S3 for file/data processing. Used Apache Kafka and AWS SQS to decouple downstream background workflows from primary API responses and handle integration failures reliably.
- Frontend & Deployment: Contributed to React-based dashboards and data-driven workflow interfaces (20% higher engagement, 15% improved retention). Deployed via Docker and CI/CD pipelines on AWS (EC2, RDS, S3, ECS); worked in Agile/Scrum sprints with stakeholders.

2. LTIMindtree — Senior Full-Stack Engineer, Chubb India Offshore AI Squad (Aug 2026 – Oct 2026)
- Short, recent squad engagement aligned with the Chubb AI engineering team.
- Worked in an enterprise microservices environment on AWS EC2 building Node.js/TypeScript backend services consumed by a React frontend.
- Collaborated with AI Architects, QEs, and BAs on Kafka-integrated data pipelines, CI/CD deployments, and AWS Lambda-driven, AI-assisted engineering workflows aligned with enterprise standards.

3. Selected Outside / Open-Source Projects
- FloodGate (npm package): Published Node.js distributed rate-limiter supporting sliding-window and token-bucket algorithms using atomic Redis Lua scripts for high-concurrency distributed workloads; built with TDD.
- Market Map Maker: Full-stack open-source visualization platform (500+ active users) with a Node.js/TypeScript backend and React Flow + Zustand drag-and-drop canvas following SOLID principles and dependency injection.`
}

export function formatCandidateContext(profile = DEFAULT_CANDIDATE_PROFILE) {
  const parts = []
  if (profile.role?.trim()) parts.push(`Target Role / Experience: ${profile.role.trim()}`)
  if (profile.techStack?.trim()) parts.push(`Primary Tech Stack: ${profile.techStack.trim()}`)
  if (profile.projects?.trim()) parts.push(`Key Projects, Challenges & Architecture:\n${profile.projects.trim()}`)
  return parts.join('\n\n')
}

export const DEFAULT_CANDIDATE_CONTEXT = formatCandidateContext(DEFAULT_CANDIDATE_PROFILE)
