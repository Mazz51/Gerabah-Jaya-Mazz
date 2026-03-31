import logo from '../assets/gerabah-jaya.png';

function Header() {
    return (
        <header style={styles.header}>
            <img src={logo} alt="Gerabah Jaya" style={styles.logo} />
            <h1 style={styles.title}>SELAMAT DATANG DI TOKO GERABAH JAYA</h1>
        </header>
    );
}

const styles = {
    header: {
        textAlign: 'center',
        paddingTop: '40px',
        paddingBottom: '20px',
        backgroundColor: '#f5f0e8'
    },
    logo: {
        width: '100%',
        maxWidth: '400px',
        height: 'auto',
        marginBottom: '20px'
    },
    title: {
        fontSize: '1.8em',
        color: '#8B4513',
        fontWeight: 'bold',
        margin: '0',
        letterSpacing: '1px'
    }
};

export default Header;