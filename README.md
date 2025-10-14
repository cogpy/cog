# cog
core cog

## CI/CD Optimization

This repository uses the Graphite CI Optimizer to intelligently skip redundant CI jobs, reducing build times and resource usage.

### Setup Required

To enable CI optimization, configure the `GRAPHITE_TOKEN` secret in your GitHub repository settings:
1. Go to Settings → Secrets and variables → Actions
2. Add a new repository secret named `GRAPHITE_TOKEN`
3. Enter your Graphite token as the value

See [.github/GRAPHITE_CI_SETUP.md](.github/GRAPHITE_CI_SETUP.md) for detailed setup instructions.
