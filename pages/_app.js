import '../styles/globals.css';
import { AuthProvider } from '../context/AuthContext';
import { BibliotecaProvider } from '../context/BibliotecaContext';

export default function App({ Component, pageProps }) {
  return (
    <AuthProvider>
      <BibliotecaProvider>
        <Component {...pageProps} />
      </BibliotecaProvider>
    </AuthProvider>
  );
}
