import { useState, useEffect } from 'react';
import Database from "@tauri-apps/plugin-sql";
import * as bcrypt from 'bcryptjs';
import './Login.css';

interface LoginProps {
    onLogin: (userId: number) => void;
}

interface User {
    id: number;
    username: string;
}

export function Login({ onLogin }: LoginProps) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isRegister, setIsRegister] = useState(false);
    const [users, setUsers] = useState<User[]>([]);

    useEffect(() => {
        async function fetchUsers() {
            try {
                const db = await Database.load("sqlite:magia-spegulo.db");
                const result = await db.select<User[]>('SELECT id, username FROM users');
                setUsers(result);
            } catch (error) {
                console.error(error);
            }
        }
        fetchUsers();
    }, []);

    const handleLogin = async () => {
        try {
            const db = await Database.load("sqlite:magia-spegulo.db");
            const result = await db.select<{id: number, password_hash: string}[]>('SELECT id, password_hash FROM users WHERE username = $1', [username]);
            if (result.length > 0) {
                const user = result[0];
                if (bcrypt.compareSync(password, user.password_hash)) {
                    onLogin(user.id);
                } else {
                    alert('Invalid username or password');
                }
            } else {
                alert('Invalid username or password');
            }
        } catch (error) {
            console.error(error);
            alert('An error occurred during login');
        }
    };

    const handleRegister = async () => {
        try {
            const db = await Database.load("sqlite:magia-spegulo.db");
            const salt = bcrypt.genSaltSync(10);
            const passwordHash = bcrypt.hashSync(password, salt);
            const result = await db.execute('INSERT INTO users (username, password_hash) VALUES ($1, $2)', [username, passwordHash]);
            if (result.lastInsertId > 0) {
                onLogin(result.lastInsertId);
            } else {
                alert('Failed to create user');
            }
        } catch (error) {
            console.error(error);
            alert(`An error occurred during registration: ${error}`);
        }
    };

    const handleDeleteUser = async (userId: number) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                const db = await Database.load("sqlite:magia-spegulo.db");
                await db.execute('DELETE FROM widget_settings WHERE user_id = $1', [userId]);
                await db.execute('DELETE FROM users WHERE id = $1', [userId]);
                setUsers(users.filter(user => user.id !== userId));
            } catch (error) {
                console.error(error);
                alert('An error occurred while deleting the user');
            }
        }
    }

    return (
        <div className="login-container">
            <div className="login-form">
                <h2>{isRegister ? 'Register' : 'Login'}</h2>

                {!isRegister && (
                    <div className="user-list">
                        {users.map(user => (
                            <div key={user.id} className="user-item" onClick={() => setUsername(user.username)}>
                                <span>{user.username}</span>
                                <button className="delete-button" onClick={(e) => { e.stopPropagation(); handleDeleteUser(user.id); }}>Delete</button>
                            </div>
                        ))}
                    </div>
                )}

                <div className="input-group">
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <div className="button-group">
                    {isRegister ? (
                        <button onClick={handleRegister}>Register</button>
                    ) : (
                        <button onClick={handleLogin}>Login</button>
                    )}
                    <button onClick={() => setIsRegister(!isRegister)} className="toggle-button">
                        {isRegister ? 'Switch to Login' : 'Switch to Register'}
                    </button>
                </div>
            </div>
        </div>
    );
}