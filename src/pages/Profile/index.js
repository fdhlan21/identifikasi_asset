import { View, Text, ScrollView, TouchableNativeFeedback, Alert, Animated, ActivityIndicator } from 'react-native'
import React, { useState, useEffect, useRef } from 'react'
import { colors, fonts } from '../../utils'
import { MyHeader, MyInput } from '../../components'
import AsyncStorage from '@react-native-async-storage/async-storage'

export default function Profile({navigation}) {
  const [kodeUnit, setKodeUnit] = useState('');
  const [namaUnit, setNamaUnit] = useState('');
  const [listUnit, setListUnit] = useState([]);
  const [loadingButton, setLoadingButton] = useState(false);
  const [buttonSuccess, setButtonSuccess] = useState(false);

  // Load data dari AsyncStorage saat pertama kali
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const savedData = await AsyncStorage.getItem('listUnit');
      if (savedData !== null) {
        const parsedData = JSON.parse(savedData);
        // Tambahkan flag animationShown untuk setiap item
        const dataWithFlag = parsedData.map(item => ({
          ...item,
          animationShown: true // karena data lama, jangan animasi lagi
        }));
        setListUnit(dataWithFlag);
      }
    } catch (error) {
      console.log('Error loading data:', error);
    }
  };

  const handleSimpan = async () => {
    if (kodeUnit === '' || namaUnit === '') {
      Alert.alert('Perhatian', 'Mohon lengkapi semua data!');
      return;
    }

    // Mulai loading
    setLoadingButton(true);

    const newUnit = {
      id: Date.now().toString(),
      kodeUnit: kodeUnit,
      namaUnit: namaUnit,
      tanggal: new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }),
      animationShown: false // flag untuk tahu ini data baru
    };

    const updatedList = [...listUnit, newUnit];
    
    try {
      // Simulasi delay untuk loading
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      await AsyncStorage.setItem('listUnit', JSON.stringify(updatedList));
      
      // Ubah ke success
      setLoadingButton(false);
      setButtonSuccess(true);
      
      // Update list dan animasi akan jalan di CardUnit
      setListUnit(updatedList);
      
      // Tampilkan alert setelah delay TAPI jangan update state list lagi
      setTimeout(() => {
        Alert.alert('Sukses', 'Data berhasil disimpan!', [
          {
            text: 'OK',
            onPress: () => {
              setButtonSuccess(false);
              // Update flag animationShown setelah alert
              const finalList = updatedList.map(item => ({
                ...item,
                animationShown: true
              }));
              setListUnit(finalList);
            }
          }
        ]);
        setKodeUnit('');
        setNamaUnit('');
      }, 800);
      
    } catch (error) {
      console.log('Error saving data:', error);
      setLoadingButton(false);
      Alert.alert('Error', 'Gagal menyimpan data!');
    }
  };

  const handleEdit = (item) => {
    setKodeUnit(item.kodeUnit);
    setNamaUnit(item.namaUnit);
    handleHapus(item.id, false);
  };

  const handleHapus = async (id, showAlert = true) => {
    const updatedList = listUnit.filter(item => item.id !== id);
    
    try {
      await AsyncStorage.setItem('listUnit', JSON.stringify(updatedList));
      setListUnit(updatedList);
      if (showAlert) {
        Alert.alert('Sukses', 'Data berhasil dihapus!');
      }
    } catch (error) {
      console.log('Error deleting data:', error);
      Alert.alert('Error', 'Gagal menghapus data!');
    }
  };

  const confirmHapus = (id) => {
    Alert.alert(
      'Konfirmasi',
      'Apakah Anda yakin ingin menghapus data ini?',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', onPress: () => handleHapus(id), style: 'destructive' }
      ]
    );
  };

  const CardUnit = ({ item, index }) => {
    const scaleAnim = useRef(new Animated.Value(item.animationShown ? 1 : 0)).current;
    const fadeAnim = useRef(new Animated.Value(item.animationShown ? 1 : 0)).current;

    useEffect(() => {
      // Hanya jalankan animasi kalau belum pernah ditampilkan
      if (!item.animationShown) {
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            delay: 0, // langsung tanpa delay
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 400,
            delay: 0,
            useNativeDriver: true,
          })
        ]).start();
      }
    }, [item.animationShown]);

    return (
      <Animated.View style={{
        transform: [{ scale: scaleAnim }],
        opacity: fadeAnim,
        padding: 20,
        backgroundColor: colors.white,
        borderRadius: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
      }}>
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 10,
        }}>
          <Text style={{
            fontFamily: fonts.primary[600],
            fontSize: 16,
            color: colors.secondary,
          }}>#{index + 1}</Text>
          <Text style={{
            fontFamily: fonts.primary[400],
            fontSize: 12,
            color: colors.primary,
            opacity: 0.6,
          }}>{item.tanggal}</Text>
        </View>

        <View style={{ marginBottom: 10 }}>
          <Text style={{
            fontFamily: fonts.primary[400],
            fontSize: 14,
            color: colors.primary,
            opacity: 0.7,
          }}>Kode Unit:</Text>
          <Text style={{
            fontFamily: fonts.primary[600],
            fontSize: 18,
            color: colors.primary,
          }}>{item.kodeUnit}</Text>
        </View>

        <View style={{ marginBottom: 15 }}>
          <Text style={{
            fontFamily: fonts.primary[400],
            fontSize: 14,
            color: colors.primary,
            opacity: 0.7,
          }}>Nama Unit:</Text>
          <Text style={{
            fontFamily: fonts.primary[600],
            fontSize: 18,
            color: colors.primary,
          }}>{item.namaUnit}</Text>
        </View>

        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}>
          <TouchableNativeFeedback onPress={() => handleEdit(item)}>
            <View style={{
              width: '48%',
              padding: 12,
              backgroundColor: colors.secondary,
              borderRadius: 8,
            }}>
              <Text style={{
                fontFamily: fonts.primary[600],
                textAlign: 'center',
                fontSize: 16,
                color: colors.primary,
              }}>Edit</Text>
            </View>
          </TouchableNativeFeedback>

          <TouchableNativeFeedback onPress={() => confirmHapus(item.id)}>
            <View style={{
              width: '48%',
              padding: 12,
              backgroundColor: '#EF4444',
              borderRadius: 8,
            }}>
              <Text style={{
                fontFamily: fonts.primary[600],
                textAlign: 'center',
                fontSize: 16,
                color: colors.white,
              }}>Hapus</Text>
            </View>
          </TouchableNativeFeedback>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={{
        flex:1,
        backgroundColor:colors.white
    }}>
      <MyHeader title="Profile"/>
    
    <ScrollView>
        <View style={{
            padding:20,
        }}>
        
        <Text style={{
          fontFamily:fonts.primary[600],
          fontSize:20,
          color:colors.secondary,
          marginBottom:20,
        }}>Tambah Unit Baru</Text>

        <MyInput 
          label="Kode Unit" 
          placeholder="Masukkan kode unit"
          value={kodeUnit}
          onChangeText={setKodeUnit}
          editable={!loadingButton && !buttonSuccess}
        />
        <MyInput 
          label="Nama Unit" 
          placeholder="Masukkan nama unit"
          value={namaUnit}
          onChangeText={setNamaUnit}
          editable={!loadingButton && !buttonSuccess}
        />

        <TouchableNativeFeedback 
          onPress={handleSimpan}
          disabled={loadingButton || buttonSuccess}
        >
            <View style={{
                padding:15,
                backgroundColor: buttonSuccess ? colors.success : (loadingButton ? colors.primary : colors.secondary),
                borderRadius:10,
                marginTop:20,
                flexDirection:'row',
                justifyContent:'center',
                alignItems:'center',
            }}>
                {loadingButton ? (
                  <>
                    <ActivityIndicator color={colors.white} size="small" style={{marginRight:10}} />
                    <Text style={{
                        fontFamily:fonts.primary[600],
                        textAlign:'center',
                        fontSize:18,
                        color:colors.white,
                    }}>Loading...</Text>
                  </>
                ) : buttonSuccess ? (
                  <Text style={{
                      fontFamily:fonts.primary[600],
                      textAlign:'center',
                      fontSize:18,
                      color:colors.white,
                  }}>✓ Berhasil disimpan!</Text>
                ) : (
                  <Text style={{
                      fontFamily:fonts.primary[600],
                      textAlign:'center',
                      fontSize:18,
                      color:colors.primary,
                  }}>Simpan</Text>
                )}
            </View>
        </TouchableNativeFeedback>

        {/* DAFTAR UNIT */}
        <Text style={{
          fontFamily:fonts.primary[600],
          fontSize:18,
          color:colors.primary,
          marginTop:30,
          marginBottom:15,
        }}>Daftar Unit ({listUnit.length})</Text>

        {listUnit.length === 0 ? (
          <View style={{
            alignItems:'center',
            marginTop:50,
          }}>
            <Text style={{
              fontFamily:fonts.primary[400],
              fontSize:14,
              color:colors.primary,
              opacity:0.5,
            }}>Belum ada unit yang terdaftar</Text>
          </View>
        ) : (
          listUnit.map((item, index) => (
            <CardUnit key={item.id} item={item} index={index} />
          ))
        )}

        </View>
    </ScrollView>
    </View>
  )
}