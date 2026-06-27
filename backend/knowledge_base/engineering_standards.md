# Engineering Standards

## Version Control Workflow
We follow the **GitFlow** methodology to structure our releases.
- **Branch Naming Conventions:**
  - `feat/<ticket-id>-<short-description>`: For new features.
  - `fix/<ticket-id>-<short-description>`: For bug fixes.
  - `hotfix/<ticket-id>-<short-description>`: For urgent production issues.

## Pull Request Guidelines
- All PRs must have at least **2 approvals** from senior peers before merging.
- CI/CD checks (linting, tests, build) must pass successfully.

## Coding Standards
Consistent code style is enforced automatically across all repositories:
- **Node.js:** We mandate the **ESLint Airbnb configuration** along with Prettier for automated formatting.
- **Python:** All Python code must strictly adhere to **PEP8** standards, verified via Flake8 and Black.
