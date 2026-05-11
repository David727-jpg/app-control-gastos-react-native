//import * as Google from 'expo-auth-session/providers/google';
//import * as WebBrowser from 'expo-web-browser';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from 'firebase/auth';
import { addDoc, collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';

/*import {
  GoogleAuthProvider,
  signInWithCredential
} from 'firebase/auth'; */
import { Button, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { auth, db } from '../../firebase';

//WebBrowser.maybeCompleteAuthSession();

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<User | null>(null);

  const [nombreGasto, setNombreGasto] = useState('');
  const [monto, setMonto] = useState('');
  const [categoria, setCategoria] = useState('');
  const [gastos, setGastos] = useState<any[]>([]);
  
  // NUENO ESTADO: Para guardar lo que buscamos en el filtro
  const [filtroCategoria, setFiltroCategoria] = useState('');

// GOOGLE AUTH
 /* const [request, response, promptAsync] = Google.useAuthRequest({
  expoClientId: 'AQUI_EL_CLIENT_ID'
});*/

// useEffect para escuchar cambios en la autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (usuarioActual) => {
      setUser(usuarioActual);
    });
    return unsubscribe;
  }, []);
// useEffect para escuchar cambios en los gastos de Firestore
  useEffect(() => {
    if (!user) return;

    const gastosRef = collection(db, "usuarios", user.uid, "gastos");
    const q = query(gastosRef, orderBy("fecha", "desc"));

    const unsubscribeGastos = onSnapshot(q, (querySnapshot) => {
      const gastosArray: any[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        gastosArray.push({ id: doc.id, ...data });
      });
      setGastos(gastosArray);
    });

    return unsubscribeGastos;
  }, [user]);


   // useEffect GOOGLE
/*useEffect(() => {
  if (response?.type === 'success') {

    const { authentication } = response;

    const credential = GoogleAuthProvider.credential(
      authentication?.idToken
    );

    signInWithCredential(auth, credential)
      .catch((error) => {
        alert(error.message);
      });
  }
}, [response]);
*/
  const handleLogin = () => {
    if(email === '' || password === '') { alert('Por favor, llena todos los campos'); return; }
    signInWithEmailAndPassword(auth, email, password).catch((error) => alert(`Error: ${error.message}`));
  };

  const handleRegister = () => {
    if(email === '' || password === '') { alert('Por favor, llena todos los campos'); return; }
    createUserWithEmailAndPassword(auth, email, password).catch((error) => alert(`Error: ${error.message}`));
  };

  const handleLogout = () => signOut(auth);

  const agregarGasto = async () => {
    if (nombreGasto === '' || monto === '' || categoria === '') {
        alert('Por favor completa los datos del gasto');
        return;
    }
    if (!user) return;

    try {
        const gastosRef = collection(db, "usuarios", user.uid, "gastos");
        await addDoc(gastosRef, {
            nombre: nombreGasto,
            monto: parseFloat(monto),
            categoria: categoria,
            fecha: new Date().toISOString()
        });
        
        setNombreGasto('');
        setMonto('');
        setCategoria('');
        alert('Gasto guardado correctamente');
    } catch (error) {
        alert('Hubo un error al guardar el gasto');
    }
  };

  // NUEVA LÓGICA: Filtramos el arreglo original basado en lo que escribas en el buscador
  const gastosFiltrados = filtroCategoria === '' 
    ? gastos 
    : gastos.filter(gasto => gasto.categoria.toLowerCase().includes(filtroCategoria.toLowerCase()));

  // NUEVA LÓGICA: Sumamos solo los gastos que pasaron el filtro
  const totalMostrar = gastosFiltrados.reduce((suma, gastoActual) => suma + gastoActual.monto, 0);

  // ---------------------------------------------------------
  // PANTALLA 1: DASHBOARD
  // ---------------------------------------------------------
  if (user) {
    return (
      <View style={styles.container}>
        <Text style={styles.titulo}>Control de Gastos</Text>
        <Text style={styles.subtitulo}>{user.email}</Text>
        
        <View style={styles.cardTotal}>
            <Text style={styles.textoTotal}>Total: ${totalMostrar.toFixed(2)}</Text>
        </View>
          
        <View style={styles.formularioGastos}>
            <TextInput style={styles.input} placeholderTextColor="#999" placeholder="Nombre del gasto (ej. Súper)" value={nombreGasto} onChangeText={setNombreGasto} />
            <TextInput style={styles.input} placeholderTextColor="#999" placeholder="Monto ($)" value={monto} onChangeText={setMonto} keyboardType="numeric" />
            <TextInput style={styles.input} placeholderTextColor="#999" placeholder="Categoría (ej. Comida)" value={categoria} onChangeText={setCategoria} />
            <Button title="AGREGAR GASTO" onPress={agregarGasto} color="#28a745" />
        </View>

        <Text style={{fontWeight: 'bold', alignSelf: 'flex-start', marginTop: 10, marginBottom: 5}}>Historial:</Text>
        
        {/* NUEVO INPUT: La barra de búsqueda */}
        <TextInput 
            style={[styles.input, { borderColor: '#007bff', borderWidth: 2 }]} 
            placeholderTextColor="#999"
            placeholder="🔍 Filtrar por categoría..." 
            value={filtroCategoria} 
            onChangeText={setFiltroCategoria} 
        />

        <FlatList
            data={gastosFiltrados} // Ahora usamos la lista filtrada
            keyExtractor={(item) => item.id}
            style={{width: '100%'}}
            renderItem={({ item }) => (
                <View style={styles.gastoItem}>
                    <View>
                        <Text style={{fontWeight: 'bold'}}>{item.nombre}</Text>
                        <Text style={{color: '#666', fontSize: 12}}>{item.categoria}</Text>
                          
                        <Text style={{color: '#999', fontSize: 11}}> {new Date(item.fecha).toLocaleDateString()}</Text>
                    </View>
                    <Text style={{fontWeight: 'bold', color: '#dc3545'}}>${item.monto.toFixed(2)}</Text>
                </View>
            )}
        />

        <View style={{width: '100%', marginTop: 15}}>
          <Button title="Cerrar Sesión" onPress={handleLogout} color="#6c757d" />
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------
  // PANTALLA 2: LOGIN
  // ---------------------------------------------------------
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Control de Gastos</Text>
      <Text style={styles.subtitulo}>Inicia sesión para continuar</Text>
      <TextInput style={styles.input} placeholderTextColor="#999" placeholder="Correo electrónico" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <TextInput style={styles.input} placeholderTextColor="#999" placeholder="Contraseña" value={password} onChangeText={setPassword} secureTextEntry />
      <View style={styles.botonContainer}><Button title="Iniciar Sesión" onPress={handleLogin} color="#007BFF" /></View>
      {/*<View style={styles.botonContainerSecundario}>
  <Button title="Continuar con Google"onPress={() => promptAsync()}color="#DB4437"/></View>*/}
      <View style={styles.botonContainerSecundario}><Button title="Registrar nuevo usuario" onPress={handleRegister} color="#28a745" /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', alignItems: 'center', justifyContent: 'flex-start', padding: 20, paddingTop: 40 },
  titulo: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  subtitulo: { fontSize: 16, color: '#666', marginBottom: 20, textAlign: 'center' },
  input: { width: '100%', height: 45, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 15, marginBottom: 10, fontSize: 16, color: '#333' },
  botonContainer: { width: '100%', marginTop: 10 },
  botonContainerSecundario: { width: '100%', marginTop: 15 },
  cardTotal: { backgroundColor: '#007bff', padding: 20, borderRadius: 10, width: '100%', alignItems: 'center', marginBottom: 20 },
  textoTotal: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  formularioGastos: { width: '100%', backgroundColor: '#fff', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#eee', marginBottom: 10 },
  gastoItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#eee', width: '100%' }
});