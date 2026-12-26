#!/usr/bin/env bash
# Compares gradle-wrapper.jar with Gradle's official checksum for the version in use.
set -euo pipefail
cd "$(dirname "$0")/../android"
version=$(sed -nE 's#^distributionUrl=.*/gradle-(.*)-(bin|all)\.zip\r?$#\1#p' gradle/wrapper/gradle-wrapper.properties)
expected=$(curl -fsSL "https://services.gradle.org/distributions/gradle-${version}-wrapper.jar.sha256")
echo "${expected}  gradle/wrapper/gradle-wrapper.jar" | sha256sum --check
