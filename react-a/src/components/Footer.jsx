function Footer() {
    return (
        <footer style={styles.footer}>
            <p style={styles.text}>© 2026 Gerabah Jaya </p>
        </footer>
    );
}

const styles = {
    footer: {
        textAlign: 'center',
        padding: '30px 20px',
        backgroundColor: '#f5f0e8',
        color: '#666',
        marginTop: '0'
    },
    text: {
        margin: 0,
        fontSize: '14px'
    }
};

export default Footer;