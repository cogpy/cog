# Graphite CI Optimizer Setup Guide

This repository has been configured to use the Graphite CI Optimizer to improve CI/CD performance by intelligently skipping redundant jobs.

## Configuration Overview

The CI optimizer has been implemented with the following key components:

### 1. CI Optimizer Job Configuration

```yaml
optimize_ci:
  runs-on: ubuntu-latest
  outputs:
    skip: ${{ steps.check_skip.outputs.skip }}
  steps:
    - name: Optimize CI
      id: check_skip
      uses: withgraphite/graphite-ci-action@main
      with:
        graphite_token: ${{ secrets.GRAPHITE_TOKEN }}
```

### 2. Updated Job Dependencies

All existing jobs now include:

```yaml
needs: optimize_ci
if: needs.optimize_ci.outputs.skip == 'false'
```

## Security Setup (Required)

⚠️ **IMPORTANT**: You must configure the `GRAPHITE_TOKEN` as a GitHub secret for the CI optimizer to work.

### Steps to Configure the Secret:

1. **Navigate to Repository Settings**:
   - Go to your GitHub repository
   - Click on "Settings" tab
   - Select "Secrets and variables" → "Actions"

2. **Add New Repository Secret**:
   - Click "New repository secret"
   - Name: `GRAPHITE_TOKEN`
   - Value: Your Graphite token (replace the hardcoded value from the problem statement)

3. **Verify Configuration**:
   - The token should appear in your secrets list as `GRAPHITE_TOKEN`
   - Workflows will now securely access the token via `${{ secrets.GRAPHITE_TOKEN }}`

## Token Security

✅ **Secure Implementation**: 
- The token is now stored as a GitHub secret instead of hardcoded in the workflow
- Follows GitHub Actions security best practices
- Token is not exposed in logs or workflow files

❌ **Previous Insecure Method** (now fixed):
```yaml
# DON'T DO THIS - tokens should never be hardcoded
graphite_token: pOraX6EHDiUkOiIYmA9358DrFHSvryBvrH9oOD8Pyvs6E4loeZDSs2RwVHKA
```

## How It Works

1. **CI Optimizer Runs First**: The `optimize_ci` job executes before all other jobs
2. **Intelligence Analysis**: Graphite analyzes the changes and determines if subsequent jobs should run
3. **Conditional Execution**: Other jobs only run if `optimize_ci.outputs.skip == 'false'`
4. **Performance Gains**: Reduces CI time and resource usage by skipping redundant builds

## Workflow Files

- `ci.yml`: Main CI pipeline with comprehensive job examples
- `example-simple.yml`: Simplified example showing basic implementation

## Benefits

- 🚀 **Faster CI/CD**: Skip redundant jobs automatically
- 💰 **Cost Reduction**: Use fewer CI/CD minutes and resources
- 🔍 **Smart Analysis**: AI-powered decision making for job execution
- 🔒 **Secure**: Token stored safely in GitHub secrets

## Troubleshooting

If jobs are being skipped unexpectedly:
1. Check the Graphite dashboard for optimization decisions
2. Verify the `GRAPHITE_TOKEN` secret is properly configured
3. Review the job dependencies and conditions

For more information, see the [Graphite CI documentation](https://docs.withgraphite.com/ci-optimizer).