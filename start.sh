#!/bin/bash

# Banking System POC - Quick Start Script
# This script helps you start all three services

echo "========================================="
echo "Banking System POC - Quick Start"
echo "========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Java is installed
if ! command -v java &> /dev/null; then
    echo -e "${YELLOW}Warning: Java not found. Please install JDK 17 or higher.${NC}"
    exit 1
fi

# Check if Maven is installed
if ! command -v mvn &> /dev/null; then
    echo -e "${YELLOW}Warning: Maven not found. Please install Maven 3.6+.${NC}"
    exit 1
fi

# Check if Node is installed
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}Warning: Node.js not found. Please install Node.js 18+.${NC}"
    exit 1
fi

# Set up Java environment (use JDK 17 if available)
if [ -d "/opt/homebrew/opt/openjdk@17" ]; then
    export PATH="/opt/homebrew/opt/openjdk@17/bin:$PATH"
    export JAVA_HOME="/opt/homebrew/opt/openjdk@17"
    echo -e "${GREEN}Using JDK 17 from Homebrew${NC}"
fi

echo "Starting services..."
echo ""

# Start System 2 (Core Banking) in background
echo -e "${GREEN}Starting System 2 (Core Banking) on port 8082...${NC}"
cd system2-corebank
mvn spring-boot:run > ../system2.log 2>&1 &
SYSTEM2_PID=$!
cd ..
sleep 5

# Start System 1 (Gateway) in background
echo -e "${GREEN}Starting System 1 (Gateway) on port 8081...${NC}"
cd system1-gateway
mvn spring-boot:run > ../system1.log 2>&1 &
SYSTEM1_PID=$!
cd ..
sleep 5

# Start React UI
echo -e "${GREEN}Starting React UI on port 5173...${NC}"
cd banking-ui
npm run dev > ../ui.log 2>&1 &
UI_PID=$!
cd ..

echo ""
echo "========================================="
echo "All services are starting..."
echo "========================================="
echo ""
echo "System 2 (Core Banking): http://localhost:8082"
echo "System 1 (Gateway):      http://localhost:8081"
echo "React UI:                http://localhost:5173"
echo ""
echo "Logs:"
echo "  - System 2: system2.log"
echo "  - System 1: system1.log"
echo "  - UI:       ui.log"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""
echo "PIDs: System2=$SYSTEM2_PID, System1=$SYSTEM1_PID, UI=$UI_PID"
echo ""

# Wait for user interrupt
trap "echo ''; echo 'Stopping all services...'; kill $SYSTEM2_PID $SYSTEM1_PID $UI_PID 2>/dev/null; exit" INT TERM

wait

