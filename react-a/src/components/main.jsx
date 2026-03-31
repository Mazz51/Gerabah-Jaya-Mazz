import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function Main() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await axios.post('http://localhost:3000/auth/login', {
                username: username,
                password: password
            });

            if (response.data.data && response.data.data.accessToken) {
                const accessToken = response.data.data.accessToken;
                const refreshToken = response.data.data.refreshToken;
                const user = response.data.data.user;
                
                // Simpan ke localStorage
                localStorage.setItem('token', accessToken);
                localStorage.setItem('refreshToken', refreshToken);
                localStorage.setItem('user', JSON.stringify(user));
                
                // Alert sukses
                alert(`Login berhasil!\n\nUsername: ${user.username}\nRole: ${user.role}`);
                
                // Langsung ke home
                navigate('/home');
            } else {
                setError('Login berhasil tapi token tidak ditemukan');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login gagal. Username atau password salah!');
        }
    };

    return (
        <main style={styles.main}>
            <div style={styles.loginContainer}>
                <h2 style={styles.title}>Silahkan Login</h2>
                
                {error && <p style={styles.error}>{error}</p>}
                
                <form onSubmit={handleSubmit} style={styles.form}>
                    <input 
                        type="text" 
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        style={styles.input}
                        required
                    />
                    
                    <input 
                        type="password" 
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={styles.input}
                        required
                    />
                    
                    <button type="submit" style={styles.button}>
                        Masuk
                    </button>
                </form>
                <p style={styles.registerLink}>
                    Belum punya akun? <Link to="/register" style={styles.link}>Daftar di sini</Link>
                </p>
            </div>
        </main>
    );
}

const styles = {
    main: {
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        backgroundColor: '#f5f0e8',
        paddingTop: '50px',
        paddingBottom: '20px'
    },
    loginContainer: {
        textAlign: 'center',
        width: '100%',
        maxWidth: '450px',
        padding: '0 20px'
    },
    title: {
        fontSize: '1.8em',
        color: '#333',
        marginBottom: '20px',
        fontWeight: '500'
    },
    error: {
        color: '#dc3545',
        backgroundColor: '#f8d7da',
        border: '1px solid #f5c6cb',
        padding: '10px',
        borderRadius: '8px',
        marginBottom: '20px',
        fontSize: '14px'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '25px'
    },
    input: {
        padding: '18px 20px',
        fontSize: '16px',
        border: '2px solid #333',
        borderRadius: '12px',
        outline: 'none',
        backgroundColor: 'white',
        color: '#333',
        fontFamily: 'inherit'
    },
    button: {
        padding: '18px',
        fontSize: '16px',
        fontWeight: '600',
        color: 'white',
        backgroundColor: '#333',
        border: '2px solid #333',
        borderRadius: '12px',
        cursor: 'pointer',
        marginTop: '15px'
    },
    registerLink: {
        marginTop: '25px',
        fontSize: '14px',
        color: '#666'
    },
    link: {
        color: '#8B4513',
        textDecoration: 'none',
        fontWeight: '600'
    }
};

export default Main;