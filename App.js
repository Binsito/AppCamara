import React,{useState,useEffect,useRef} from "react";
import { StyleSheet, Text, View, TouchableOpacity, Alert, Image } from "react-native";
import { Camera,CameraView,useCameraPermissions,FlashMode } from "expo-camera";
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';

export default function CameraGalleryApp() {
  const [permission, requestPermission] = useCameraPermissions();
  const [hasGalleryPermission, setHasGalleryPermission] = useState(null);
  const [facing, setFacing] = useState('back');
  const [capturedImage, setCapturedImage] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const cameraRef = useRef(null);
  
  useEffect(() => {
    requestGalleryPermission();
  }, []);
  const requestGalleryPermission = async () => {
    const galleryStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();
    setHasGalleryPermission(galleryStatus.status === 'granted');

    if (galleryStatus.status !== 'granted') {
      Alert.alert('Permiso denegado', 'Rifate el acceso de tu galeria krnal.');
    }
  };
  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({quality: 0.8});
        setCapturedImage(photo.uri);
        setShowCamera(false);
      } catch (error) {
        Alert.alert('Error', 'No se pudo tomar la foto :(.');
        console.error(error);
      }
    }
  }
  const savePictureToGallery = async (uri) => {
    try {
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('CamaraApp', asset, false);
      Alert.alert('Éxito', 'Imagen guardada en la galería!');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la imagen en la galería :(.');
      console.error(error);
    }
  }

  const pickImageFromGallery = async () => {
    if (!hasGalleryPermission) {
      Alert.alert('Permiso denegado', 'Rifate el acceso de tu galeria krnal.');
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled) {
        setCapturedImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo seleccionar la imagen :(.');
      console.error(error);
    }
  }
  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  }

  if (!permission || permission.status !== 'granted') {
    return (
      <View style={styles.container}>
        <Text>Se necesita permiso para usar la cámara.</Text>
        <Text>No se ha concedio acceso a la cámara.</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Solicitar acceso</Text>
        </TouchableOpacity> 
      </View>
      
    );
  }
  if(!permission.granted){
    return(
      <View style={styles.container}>
        <Text>No se ha concedio acceso a la cámara.</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Solicitar acceso</Text>
        </TouchableOpacity> 
      </View>
    )
  }
  if(showCamera){
    return (
      <View style={styles.fullscreen}>
        <CameraView style={styles.camera} facing={facing} ref={cameraRef}/>
        
        <View style={styles.cameraButtonContainer}>
          <TouchableOpacity style={styles.cameraButton} onPress={toggleCameraFacing}>
            <Text style={styles.cameraButtonText}>Voltear</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
            <View style={styles.captureButtonInner}/>
            {/* <Text style={styles.cameraButtonText}>Tomar Foto</Text> */}
          </TouchableOpacity>
          <TouchableOpacity style={styles.cameraButton} onPress={()=>setShowCamera(false)}>
            <Text style={styles.cameraButtonText}>Cerrar</Text>
          </TouchableOpacity>

        </View>
        {/* </CameraView> */}
      </View>

    );
  }
  return (
    <View style={styles.container}>
      <Text style={styles.tittle}>Camara y Galeria App</Text>
      {capturedImage && (
        <Image source={{ uri: capturedImage }} style={styles.preview} />
      )}
      <TouchableOpacity style={styles.button} onPress={() => setShowCamera(true)}>
        <Text style={styles.buttonText}>Abrir Cámara 📷</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={pickImageFromGallery}>
        <Text style={styles.buttonText}>Abrir galeria 🖼️</Text>
      </TouchableOpacity>
      
      {capturedImage && (
        <TouchableOpacity style={styles.clearButton} onPress={() => setCapturedImage(null)}>
          <Text style={styles.buttonText}>Borrar Imagen ❌</Text>
        </TouchableOpacity>
      )}
      {capturedImage && (
        <TouchableOpacity style={styles.button} onPress={() => savePictureToGallery(capturedImage)}>
          <Text style={styles.buttonText}>Guardar en galería 💾</Text>
        </TouchableOpacity>
      )}

    </View>
  )

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  fullscreen:{
    flex:1,
  },
  tittle:{
    fontSize:24,
    marginBottom:30,
    fontWeight:'bold',
    color:'#333',
  },
  text:{
    fontSize:18,
    marginBottom:20,
    color:'#555',
  },
  button:{
    backgroundColor:'#007bff',
    paddingVertical:15,
    paddingHorizontal:30,
    borderRadius:10,
    marginVertical:10,
    minwidth:200,
    alignItems:'center',
  },
  clearButton:{
    backgroundColor:'#ff3b30',
    paddingVertical:15,
    paddingHorizontal:30,
    borderRadius:10,
    marginVertical:10,
    minwidth:200,
    alignItems:'center',
  },
  buttonText:{
    color:'#fff',
    fontSize:16,
    fontWeight:'600',
  },
  preview:{
    width:300,
    height:300,
    borderRadius:10,
    marginBottom:20,
  },
  camera:{
    flex:1,
  },
  cameraButtonContainer:{
    flex:1,
    backgroundColor:'transparent',
    flexDirection:'row',
    justifyContent:'space-around',
    alignItems:'flex-end',
    paddingBottom:0,
    position:'absolute',
    alignContent:'center',
    width:'100%',
    bottom:20,
  },
  cameraButton:{
    backgroundColor:'rgba(0,0,0,0.5)',
    paddingHorizontal:20,
    paddingVertical:10,
    borderRadius:10,
  },
  cameraButtonText:{
    color:'#fff',
    fontSize:16,
    fontWeight:'600',
  },
  captureButton:{
    width:70,
    height:70,
    borderRadius:35,
    backgroundColor:'rgba(255,255,255,0.7)',
    justifyContent:'center',
    alignItems:'center',
    borderWidth:4,
    borderColor:'#rgba(0,0,0,0.3)',
  },
  captureButtonInner:{
    width:60,
    height:60,
    borderRadius:30,
    backgroundColor:'#fff',
    position:'absolute',
    //position absolute para centrar el boton interno
  },
});

// https://docs.expo.dev/versions/latest/sdk/camera/