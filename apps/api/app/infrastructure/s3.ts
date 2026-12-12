import AWS from 'aws-sdk'
import env from '#start/env.js'

export const s3Client = new AWS.S3({
  accessKeyId: env.get('S3_ACCESS_KEY_ID'),
  secretAccessKey: env.get('S3_SECRET_ACCESS_KEY'),
  region: env.get('S3_REGION')
})
