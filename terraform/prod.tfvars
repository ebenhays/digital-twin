project_name             = "twin"
environment              = "prod"
bedrock_model_id         = "eu.amazon.nova-lite-v1:0"
lambda_timeout           = 60
api_throttle_burst_limit = 20
api_throttle_rate_limit  = 10
use_custom_domain        = false
root_domain              = ""  # Set to your domain and use_custom_domain = true when ready