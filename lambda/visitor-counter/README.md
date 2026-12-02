# Visitor counter Lambda

Source for the live AWS Lambda function `updateVisitorCount`. It is a read-only copy of the deployed code, added so the counter is in this repository. The function is **not** defined or deployed by the Terraform in this repo, which covers the S3 bucket and CloudFront distribution only.

## What it does

On each invocation, the function atomically increments a counter in DynamoDB and returns the new value as JSON:

```json
{"count": 123}
```

It uses table `VisitorCount`, item key `id = "1"`, and attribute `views`. `views` is a reserved word in DynamoDB, so the update expression aliases it as `#v`. If the attribute is missing, it starts at 0 and then adds 1.

## Runtime

- Runtime: Python 3.14
- Handler: `lambda_function.lambda_handler`
- Memory: 128 MB
- Timeout: 3 seconds
- No environment variables. The table name is hardcoded.

## How the page calls it

`resume-site/assets/script.js` runs a `fetch()` (GET) against the API Gateway URL:

`https://46ml85m8zb.execute-api.us-east-1.amazonaws.com/updateVisitorCount`

and writes `data.count` into the `#visitor-count` element in the footer. A GET increments the counter. This is a side effect of visiting the page.

The function’s HTTP response is the Lambda proxy shape (`statusCode`, CORS headers, `body`). CORS is set to `Access-Control-Allow-Origin: *`.
