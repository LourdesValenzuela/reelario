import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        {children}
      </main>
      <footer className="footer">
        <p>© 2024 Reelario · Datos provistos por <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">TMDB</a></p>
      </footer>
    </div>
  );
}
