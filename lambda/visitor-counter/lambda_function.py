import json
import boto3
from decimal import Decimal

# Connect to DynamoDB
dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('VisitorCount')

def lambda_handler(event, context):
    try:
        # Update the Item
        response = table.update_item(
            Key={
                'id': '1'
            },
            # We use '#v' as a placeholder for 'views' because 'views' is a reserved word
            UpdateExpression='SET #v = if_not_exists(#v, :start) + :inc',
            
            # This map tells DynamoDB that '#v' stands for the column 'views'
            ExpressionAttributeNames={
                '#v': 'views'
            },
            
            ExpressionAttributeValues={
                ':inc': 1,
                ':start': 0
            },
            ReturnValues="UPDATED_NEW"
        )
        
        # Get the new view count (Convert Decimal to int for JSON)
        visit_count = int(response['Attributes']['views'])
        
        return {
            'statusCode': 200,
            'headers': {
                'Access-Control-Allow-Origin': '*',  # REQUIRED for CORS
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
            },
            'body': json.dumps({'count': visit_count})
        }
        
    except Exception as e:
        print(f"CRITICAL ERROR: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }
