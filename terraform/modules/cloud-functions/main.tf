variable "project_id" {
  description = "GCP project ID"
  type        = string
}

variable "region" {
  description = "GCP region for the Cloud Function"
  type        = string
  default     = "us-central1"
}

variable "function_name" {
  description = "Name of the Cloud Function"
  type        = string
}

variable "runtime" {
  description = "Runtime for the Cloud Function"
  type        = string
  default     = "nodejs20"
}

variable "entry_point" {
  description = "Entry point function name"
  type        = string
  default     = "handler"
}

variable "memory_mb" {
  description = "Memory allocated to the function in MB"
  type        = number
  default     = 256
}

variable "timeout_seconds" {
  description = "Function timeout in seconds"
  type        = number
  default     = 60
}

variable "trigger_type" {
  description = "Trigger type: http or pubsub"
  type        = string
  default     = "http"
}

variable "source_bucket" {
  description = "GCS bucket containing the function source"
  type        = string
}

variable "source_archive" {
  description = "GCS object path for the function source archive"
  type        = string
}

variable "labels" {
  description = "Labels to apply to the function"
  type        = map(string)
  default     = {}
}

variable "environment_variables" {
  description = "Environment variables for the function"
  type        = map(string)
  default     = {}
}

resource "google_cloudfunctions2_function" "function" {
  name     = var.function_name
  location = var.region
  project  = var.project_id

  build_config {
    runtime     = var.runtime
    entry_point = var.entry_point

    source {
      storage_source {
        bucket = var.source_bucket
        object = var.source_archive
      }
    }
  }

  service_config {
    max_instance_count    = 10
    min_instance_count    = 0
    available_memory      = "${var.memory_mb}M"
    timeout_seconds       = var.timeout_seconds
    environment_variables = var.environment_variables

    service_account_email = google_service_account.function_sa.email
  }

  labels = merge(var.labels, {
    managed-by = "infra-edge"
  })
}

resource "google_service_account" "function_sa" {
  project      = var.project_id
  account_id   = "cf-${var.function_name}"
  display_name = "Service account for Cloud Function ${var.function_name}"
}

# Allow unauthenticated access for HTTP-triggered functions
resource "google_cloud_run_service_iam_member" "invoker" {
  count = var.trigger_type == "http" ? 1 : 0

  project  = var.project_id
  location = var.region
  service  = google_cloudfunctions2_function.function.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}

output "function_name" {
  value = google_cloudfunctions2_function.function.name
}

output "function_uri" {
  value = google_cloudfunctions2_function.function.service_config[0].uri
}

output "function_region" {
  value = var.region
}
