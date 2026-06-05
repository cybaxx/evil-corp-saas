CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS records (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (username, email, password_hash, role) VALUES
    ('elliot', 'elliot@ecorp.local', '$2b$12$virDULQNe7TGsV1SIdYhVuSSgaF68j3G4FJv8GI4Re.870Ymx3kmy', 'admin'),
    ('darlene', 'darlene@ecorp.local', '$2b$12$virDULQNe7TGsV1SIdYhVuSSgaF68j3G4FJv8GI4Re.870Ymx3kmy', 'user'),
    ('mrrobot', 'mrrobot@ecorp.local', '$2b$12$virDULQNe7TGsV1SIdYhVuSSgaF68j3G4FJv8GI4Re.870Ymx3kmy', 'user')
ON CONFLICT (username) DO NOTHING;

INSERT INTO records (user_id, title, description, status) VALUES
    (1, 'Phase 1: Reconnaissance', 'Initial network mapping of E-Corp infrastructure', 'active'),
    (1, 'Phase 2: Exploitation', 'Deploying the rootkit on Steel Mountain systems', 'pending'),
    (2, 'F Society Propaganda', 'Release video manifesto on all E-Corp screens', 'active'),
    (3, 'Project Mayhem', 'Phase 3 execution plan — encrypted', 'locked');
