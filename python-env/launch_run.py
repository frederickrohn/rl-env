#!/usr/bin/env python3
"""
Launch a RunRL training run for the Vitest coding environment.

Usage:
    export RUNRL_API_KEY="your_api_key"
    python launch_run.py
"""

import os
import sys
from pathlib import Path

from runrl import RunRLClient


def main():
    # Check for API key
    api_key = os.environ.get("RUNRL_API_KEY")
    if not api_key:
        print("Error: RUNRL_API_KEY environment variable not set")
        print("Set it with: export RUNRL_API_KEY='your_api_key'")
        sys.exit(1)

    # Initialize client
    client = RunRLClient(api_key=api_key)
    print(f"Connected to RunRL at: {client.config.base_url}")

    # Get paths
    script_dir = Path(__file__).parent
    project_root = script_dir.parent
    dataset_path = project_root / "datasets" / "vitest_coding_train.jsonl"
    env_path = script_dir / "CodingWithVitestEnv.py"

    # Check files exist
    if not dataset_path.exists():
        print(f"Error: Dataset file not found: {dataset_path}")
        sys.exit(1)
    if not env_path.exists():
        print(f"Error: Environment file not found: {env_path}")
        sys.exit(1)

    print("\n📤 Uploading files...")

    # Upload dataset as prompt file
    print(f"  Uploading dataset: {dataset_path}")
    prompt_file = client.files.upload_path(
        str(dataset_path),
        file_type="prompt",
        name="vitest_coding_train"
    )
    print(f"  ✅ Dataset uploaded: {prompt_file.id}")

    # Upload environment wrapper
    print(f"  Uploading environment: {env_path}")
    env_file = client.files.upload_path(
        str(env_path),
        file_type="environment",
        name="CodingWithVitestEnv"
    )
    print(f"  ✅ Environment uploaded: {env_file.id}")

    print("\n🚀 Launching training run...")

    # Create run
    future = client.runs.create(
        model="Qwen/Qwen2.5-3B-Instruct",  # Start with small model for testing
        prompt_file_id=prompt_file.id,
        type="environment",
        environment_file_id=env_file.id,
        completion_length=512,  # Code can be longer
        epochs=1,  # Start with 1 epoch for testing
    )

    print(f"  ✅ Run created: {future.initial.id}")
    print(f"  Status: {future.initial.status}")
    print(f"\n⏳ Waiting for run to complete...")
    print(f"  (This may take a while. Press Ctrl+C to cancel and check status later)")

    try:
        # Wait for completion
        run = future.result()
        print(f"\n✅ Run completed!")
        print(f"  Run ID: {run.id}")
        print(f"  Final Status: {run.status}")
        print(f"\nView logs: client.runs.logs('{run.id}')")
        print(f"View metrics: client.runs.metrics('{run.id}')")

    except KeyboardInterrupt:
        print(f"\n⚠️  Run interrupted. Run ID: {future.initial.id}")
        print(f"  Check status later with: client.runs.get('{future.initial.id}')")
        sys.exit(0)
    except Exception as e:
        print(f"\n❌ Error during run: {e}")
        print(f"  Run ID: {future.initial.id}")
        sys.exit(1)


if __name__ == "__main__":
    main()

