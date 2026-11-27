#!/bin/bash

# Test script for shared login functionality
# Tests ADMIN, USER, and MANAGER login through /api/auth/login endpoint

API_URL="http://localhost:3001/api"

echo "==============================================="
echo "SHARED LOGIN TEST SUITE"
echo "==============================================="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
TESTS_RUN=0
TESTS_PASSED=0

test_login() {
    local email=$1
    local password=$2
    local expected_role=$3
    local test_name=$4
    
    TESTS_RUN=$((TESTS_RUN + 1))
    
    echo "Test $TESTS_RUN: $test_name"
    echo "  Email: $email"
    echo "  Expected Role: $expected_role"
    
    response=$(curl -s -X POST "$API_URL/auth/login" \
        -H "Content-Type: application/json" \
        -d "{\"email\":\"$email\",\"password\":\"$password\"}")
    
    # Check if response contains the expected role
    if echo "$response" | grep -q "\"role\":\"$expected_role\""; then
        echo -e "  ${GREEN}✓ PASSED${NC}"
        TESTS_PASSED=$((TESTS_PASSED + 1))
        
        # Extract and display tokens (first 20 chars for brevity)
        access_token=$(echo "$response" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
        echo "  Access Token: ${access_token:0:20}..."
    else
        echo -e "  ${RED}✗ FAILED${NC}"
        echo "  Response: $response"
    fi
    
    echo ""
}

test_invalid_login() {
    local email=$1
    local password=$2
    local test_name=$3
    
    TESTS_RUN=$((TESTS_RUN + 1))
    
    echo "Test $TESTS_RUN: $test_name"
    echo "  Email: $email"
    
    response=$(curl -s -X POST "$API_URL/auth/login" \
        -H "Content-Type: application/json" \
        -d "{\"email\":\"$email\",\"password\":\"$password\"}")
    
    # Check if response is 401 Unauthorized
    if echo "$response" | grep -q "Invalid credentials\|Unauthorized\|inactive"; then
        echo -e "  ${GREEN}✓ PASSED${NC} (correctly rejected)"
        TESTS_PASSED=$((TESTS_PASSED + 1))
    else
        echo -e "  ${RED}✗ FAILED${NC} (should have been rejected)"
        echo "  Response: $response"
    fi
    
    echo ""
}

echo "Prerequisites:"
echo "- Backend running on http://localhost:3001"
echo "- Database populated with test users"
echo ""
echo "Replace email/password values below with actual test data"
echo ""
echo "==============================================="
echo "RUNNING TESTS"
echo "==============================================="
echo ""

# Test 1: Valid Admin Login
test_login "admin@example.com" "admin_password" "ADMIN" "Valid Admin Login"

# Test 2: Valid User Login
test_login "user@example.com" "user_password" "USER" "Valid User Login"

# Test 3: Valid Manager Login
test_login "manager@example.com" "manager_password" "MANAGER" "Valid Manager Login"

# Test 4: Invalid Password
test_invalid_login "admin@example.com" "wrong_password" "Invalid Password for Admin"

# Test 5: Non-existent Email
test_invalid_login "nonexistent@example.com" "password" "Non-existent Email"

# Test 6: Inactive Manager (if exists)
test_invalid_login "inactive_manager@example.com" "password" "Inactive Manager Login"

echo "==============================================="
echo "TEST SUMMARY"
echo "==============================================="
echo "Tests Run: $TESTS_RUN"
echo -e "Tests Passed: ${GREEN}$TESTS_PASSED${NC}"
echo -e "Tests Failed: ${RED}$((TESTS_RUN - TESTS_PASSED))${NC}"

if [ $TESTS_PASSED -eq $TESTS_RUN ]; then
    echo -e "${GREEN}✓ ALL TESTS PASSED${NC}"
    exit 0
else
    echo -e "${RED}✗ SOME TESTS FAILED${NC}"
    exit 1
fi
