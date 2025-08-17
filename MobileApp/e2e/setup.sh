#!/bin/bash

# 🧪 Detox E2E Testing Framework Setup Script
# This script sets up the complete E2E testing environment

set -e

echo "🚀 Setting up Detox E2E Testing Framework..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running on macOS
is_macos() {
    [[ "$OSTYPE" == "darwin"* ]]
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check Node.js version
check_node_version() {
    print_status "Checking Node.js version..."
    
    if ! command_exists node; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js version 18+ is required. Current version: $(node -v)"
        exit 1
    fi
    
    print_success "Node.js version: $(node -v)"
}

# Check npm
check_npm() {
    print_status "Checking npm..."
    
    if ! command_exists npm; then
        print_error "npm is not installed. Please install npm first."
        exit 1
    fi
    
    print_success "npm version: $(npm -v)"
}

# Install global dependencies
install_global_deps() {
    print_status "Installing global dependencies..."
    
    if ! command_exists detox; then
        print_status "Installing Detox CLI globally..."
        npm install -g detox-cli
        print_success "Detox CLI installed"
    else
        print_success "Detox CLI already installed"
    fi
}

# Install project dependencies
install_project_deps() {
    print_status "Installing project dependencies..."
    
    if [ -f "package.json" ]; then
        npm install
        print_success "Project dependencies installed"
    else
        print_error "package.json not found. Please run this script from the project root."
        exit 1
    fi
}

# Setup Android environment
setup_android() {
    print_status "Setting up Android environment..."
    
    if ! command_exists adb; then
        print_warning "Android SDK not found. Please install Android Studio and set up ANDROID_HOME."
        print_warning "You can skip this step if you only want to test on iOS."
        return 1
    fi
    
    print_status "Android SDK found at: $ANDROID_HOME"
    
    # Check if emulator exists
    if command_exists emulator; then
        print_status "Checking Android emulators..."
        AVD_LIST=$(emulator -list-avds 2>/dev/null || echo "")
        
        if [ -z "$AVD_LIST" ]; then
            print_warning "No Android Virtual Devices found."
            print_warning "Please create an AVD using Android Studio or run:"
            print_warning "avdmanager create avd -n 'Pixel_7_API_34' -k 'system-images;android-34;google_apis;x86_64' -d 'pixel_7'"
        else
            print_success "Available AVDs:"
            echo "$AVD_LIST" | while read -r avd; do
                echo "  - $avd"
            done
        fi
    fi
    
    return 0
}

# Setup iOS environment
setup_ios() {
    if ! is_macos; then
        print_warning "iOS setup skipped (not running on macOS)"
        return 1
    fi
    
    print_status "Setting up iOS environment..."
    
    if ! command_exists xcrun; then
        print_warning "Xcode not found. Please install Xcode from the App Store."
        return 1
    fi
    
    print_status "Checking iOS simulators..."
    SIMULATOR_LIST=$(xcrun simctl list devices 2>/dev/null | grep "iPhone" || echo "")
    
    if [ -z "$SIMULATOR_LIST" ]; then
        print_warning "No iOS simulators found."
        print_warning "Please install iOS Simulator through Xcode."
    else
        print_success "Available iOS simulators:"
        echo "$SIMULATOR_LIST" | head -10
    fi
    
    return 0
}

# Verify Detox installation
verify_detox() {
    print_status "Verifying Detox installation..."
    
    if command_exists detox; then
        print_status "Running Detox doctor..."
        npm run detox:doctor || {
            print_warning "Detox doctor found some issues. Please review the output above."
        }
        print_success "Detox verification completed"
    else
        print_error "Detox CLI not found. Please install it manually: npm install -g detox-cli"
        exit 1
    fi
}

# Create necessary directories
create_directories() {
    print_status "Creating necessary directories..."
    
    mkdir -p e2e/artifacts
    mkdir -p e2e/reports
    mkdir -p e2e/coverage
    
    print_success "Directories created"
}

# Run initial test
run_initial_test() {
    print_status "Running initial test to verify setup..."
    
    # Check if we can run a simple test
    if npm run detox:doctor >/dev/null 2>&1; then
        print_success "Initial test passed"
    else
        print_warning "Initial test failed. This might be normal if emulators are not running."
    fi
}

# Main setup function
main() {
    echo "🧪 Detox E2E Testing Framework Setup"
    echo "=================================="
    echo ""
    
    # Check prerequisites
    check_node_version
    check_npm
    
    # Install dependencies
    install_global_deps
    install_project_deps
    
    # Setup platforms
    setup_android
    setup_ios
    
    # Create directories
    create_directories
    
    # Verify installation
    verify_detox
    
    # Run initial test
    run_initial_test
    
    echo ""
    echo "🎉 Setup completed successfully!"
    echo ""
    echo "Next steps:"
    echo "1. Start your Android emulator or iOS simulator"
    echo "2. Run: npm run detox:build:android (or ios)"
    echo "3. Run: npm run test:e2e:android (or ios)"
    echo ""
    echo "For detailed instructions, see: e2e/README.md"
    echo ""
}

# Run main function
main "$@"
