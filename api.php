<?php
// ===================================
// API ENDPOINTS FOR INSURANCE SYSTEM
// ===================================

require_once 'db_connect.php';

// Set headers for API
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

// Get request method and action
$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : '';

// ===================================
// POLICYHOLDERS ENDPOINTS
// ===================================

if ($action == 'get_policyholders') {
    try {
        $stmt = $conn->query("SELECT * FROM Policyholders ORDER BY policyholder_id DESC");
        $policyholders = $stmt->fetchAll();
        sendResponse(true, "Policyholders retrieved successfully", $policyholders);
    } catch(PDOException $e) {
        sendResponse(false, $e->getMessage());
    }
}

if ($action == 'add_policyholder' && $method == 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    try {
        $stmt = $conn->prepare("INSERT INTO Policyholders (name, dob, contact, email, address) 
                                VALUES (:name, :dob, :contact, :email, :address)");

        $stmt->execute([
            ':name' => sanitize($data['name']),
            ':dob' => sanitize($data['dob']),
            ':contact' => sanitize($data['contact']),
            ':email' => sanitize($data['email']),
            ':address' => sanitize($data['address'])
        ]);

        sendResponse(true, "Policyholder added successfully", ['id' => $conn->lastInsertId()]);
    } catch(PDOException $e) {
        sendResponse(false, $e->getMessage());
    }
}

if ($action == 'delete_policyholder' && $method == 'DELETE') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;

    try {
        $stmt = $conn->prepare("DELETE FROM Policyholders WHERE policyholder_id = :id");
        $stmt->execute([':id' => $id]);
        sendResponse(true, "Policyholder deleted successfully");
    } catch(PDOException $e) {
        sendResponse(false, $e->getMessage());
    }
}

// ===================================
// AGENTS ENDPOINTS
// ===================================

if ($action == 'get_agents') {
    try {
        $stmt = $conn->query("SELECT * FROM Agents ORDER BY agent_id DESC");
        $agents = $stmt->fetchAll();
        sendResponse(true, "Agents retrieved successfully", $agents);
    } catch(PDOException $e) {
        sendResponse(false, $e->getMessage());
    }
}

if ($action == 'add_agent' && $method == 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    try {
        $stmt = $conn->prepare("INSERT INTO Agents (agent_name, phone, email, commission_rate, joining_date) 
                                VALUES (:name, :phone, :email, :commission, :joining)");

        $stmt->execute([
            ':name' => sanitize($data['agent_name']),
            ':phone' => sanitize($data['phone']),
            ':email' => sanitize($data['email']),
            ':commission' => floatval($data['commission_rate']),
            ':joining' => sanitize($data['joining_date'])
        ]);

        sendResponse(true, "Agent added successfully", ['id' => $conn->lastInsertId()]);
    } catch(PDOException $e) {
        sendResponse(false, $e->getMessage());
    }
}

// ===================================
// POLICIES ENDPOINTS
// ===================================

if ($action == 'get_policies') {
    try {
        $stmt = $conn->query("SELECT p.*, ph.name as policyholder_name, a.agent_name 
                              FROM Policies p
                              LEFT JOIN Policyholders ph ON p.policyholder_id = ph.policyholder_id
                              LEFT JOIN Agents a ON p.agent_id = a.agent_id
                              ORDER BY p.policy_id DESC");
        $policies = $stmt->fetchAll();
        sendResponse(true, "Policies retrieved successfully", $policies);
    } catch(PDOException $e) {
        sendResponse(false, $e->getMessage());
    }
}

if ($action == 'add_policy' && $method == 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    try {
        $stmt = $conn->prepare("INSERT INTO Policies 
                                (policyholder_id, agent_id, policy_type, premium, coverage_amount, start_date, end_date) 
                                VALUES (:ph_id, :agent_id, :type, :premium, :coverage, :start, :end)");

        $stmt->execute([
            ':ph_id' => intval($data['policyholder_id']),
            ':agent_id' => intval($data['agent_id']),
            ':type' => sanitize($data['policy_type']),
            ':premium' => floatval($data['premium']),
            ':coverage' => floatval($data['coverage_amount']),
            ':start' => sanitize($data['start_date']),
            ':end' => sanitize($data['end_date'])
        ]);

        sendResponse(true, "Policy added successfully", ['id' => $conn->lastInsertId()]);
    } catch(PDOException $e) {
        sendResponse(false, $e->getMessage());
    }
}

// ===================================
// CLAIMS ENDPOINTS
// ===================================

if ($action == 'get_claims') {
    try {
        $stmt = $conn->query("SELECT c.*, p.policy_type, ph.name as policyholder_name 
                              FROM Claims c
                              LEFT JOIN Policies p ON c.policy_id = p.policy_id
                              LEFT JOIN Policyholders ph ON p.policyholder_id = ph.policyholder_id
                              ORDER BY c.claim_id DESC");
        $claims = $stmt->fetchAll();
        sendResponse(true, "Claims retrieved successfully", $claims);
    } catch(PDOException $e) {
        sendResponse(false, $e->getMessage());
    }
}

if ($action == 'add_claim' && $method == 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    try {
        $stmt = $conn->prepare("INSERT INTO Claims (policy_id, claim_date, claim_amount, status, remarks) 
                                VALUES (:policy_id, :date, :amount, :status, :remarks)");

        $stmt->execute([
            ':policy_id' => intval($data['policy_id']),
            ':date' => sanitize($data['claim_date']),
            ':amount' => floatval($data['claim_amount']),
            ':status' => sanitize($data['status']),
            ':remarks' => sanitize($data['remarks'])
        ]);

        sendResponse(true, "Claim filed successfully", ['id' => $conn->lastInsertId()]);
    } catch(PDOException $e) {
        sendResponse(false, $e->getMessage());
    }
}

// ===================================
// STATISTICS ENDPOINTS
// ===================================

if ($action == 'get_statistics') {
    try {
        $stats = [];

        // Total policyholders
        $stmt = $conn->query("SELECT COUNT(*) as count FROM Policyholders");
        $stats['total_policyholders'] = $stmt->fetch()['count'];

        // Total policies
        $stmt = $conn->query("SELECT COUNT(*) as count FROM Policies WHERE status = 'Active'");
        $stats['active_policies'] = $stmt->fetch()['count'];

        // Total claims
        $stmt = $conn->query("SELECT COUNT(*) as count, SUM(claim_amount) as total 
                              FROM Claims WHERE status = 'Pending'");
        $pending = $stmt->fetch();
        $stats['pending_claims'] = $pending['count'];
        $stats['pending_amount'] = $pending['total'];

        // Total agents
        $stmt = $conn->query("SELECT COUNT(*) as count FROM Agents WHERE status = 'Active'");
        $stats['active_agents'] = $stmt->fetch()['count'];

        sendResponse(true, "Statistics retrieved successfully", $stats);
    } catch(PDOException $e) {
        sendResponse(false, $e->getMessage());
    }
}

// If no action matched
if (empty($action)) {
    sendResponse(false, "No action specified");
}
?>