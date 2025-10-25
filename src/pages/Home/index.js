import { StyleSheet, StatusBar, BackHandler, Alert, View, Text, Image, TouchableOpacity, Modal, TextInput, ScrollView } from 'react-native';
import React, { useRef, useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import RNPrint from 'react-native-print';
import { colors, fonts } from '../../utils';
import { Icon } from 'react-native-elements';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';

export default function Home({ navigation }) {
  const [showModal, setShowModal] = useState(false);
  const [deskripsi1Ya, setDeskripsi1Ya] = useState('Properti dijual dan atau diserahkan dalam rangka pelayanan kepada masyarakat');
  const [deskripsi2Ya, setDeskripsi2Ya] = useState('Properti digunakan dalam kegiatan pemerintahan dimanfaatkan oleh masyarakat umum, dalam produksi atau penyediaan barang atau jasa atau untuk tujuan administratif');
  const [deskripsi3Tidak, setDeskripsi3Tidak] = useState('Tidak dijual dan dimanfaatkan kegiatan pemerintahan untuk umum dan administratif');

  useEffect(() => {
    loadDeskripsi();
  }, []);

  const loadDeskripsi = async () => {
    try {
      const desk1 = await AsyncStorage.getItem('deskripsi1Ya');
      const desk2 = await AsyncStorage.getItem('deskripsi2Ya');
      const desk3 = await AsyncStorage.getItem('deskripsi3Tidak');
      
      if (desk1) setDeskripsi1Ya(desk1);
      if (desk2) setDeskripsi2Ya(desk2);
      if (desk3) setDeskripsi3Tidak(desk3);
    } catch (error) {
      console.log('Error loading deskripsi:', error);
    }
  };

  const saveDeskripsi = async () => {
    try {
      await AsyncStorage.setItem('deskripsi1Ya', deskripsi1Ya);
      await AsyncStorage.setItem('deskripsi2Ya', deskripsi2Ya);
      await AsyncStorage.setItem('deskripsi3Tidak', deskripsi3Tidak);
    } catch (error) {
      console.log('Error saving deskripsi:', error);
    }
  };

  const getKeterangan = (item) => {
    if (item.jawaban1 === 'ya') {
      return deskripsi1Ya;
    } else if (item.jawaban2 === 'ya') {
      return deskripsi2Ya;
    } else if (item.jawaban3 === 'tidak' || item.jawaban2 === 'tidak') {
      return deskripsi3Tidak;
    }
    return '-';
  };

  const handleDownloadCSV = async () => {
    try {
      // Simpan deskripsi dulu
      await saveDeskripsi();

      // Ambil data aset
      const savedData = await AsyncStorage.getItem('listAset');
      const listAset = savedData ? JSON.parse(savedData) : [];

      if (listAset.length === 0) {
        Alert.alert('Perhatian', 'Belum ada data aset untuk didownload!');
        return;
      }

      // Header CSV
      let csvContent = '"Kode Aset","Nama Aset","Klasifikasi","Keterangan","Tanggal Input"\n';

      // Data rows
      listAset.forEach(item => {
        const keterangan = getKeterangan(item);
        const klasifikasi = item.klasifikasi.replace('Properti merupakan ', '');
        const tanggal = new Date().toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
        
        csvContent += `"${item.kodeAset}","${item.namaAset}","${klasifikasi}","${keterangan}","${tanggal}"\n`;
      });

      // Generate filename dengan timestamp
      const timestamp = Date.now();
      const filename = `data_aset_${timestamp}.csv`;
      const path = `${RNFS.DownloadDirectoryPath}/${filename}`;

      // Write file
      await RNFS.writeFile(path, csvContent, 'utf8');

      // Share file
      await Share.open({
        title: 'Download CSV',
        message: 'File CSV berhasil dibuat!',
        url: `file://${path}`,
        type: 'text/csv',
      });

      Alert.alert('Sukses', `File berhasil disimpan di:\n${path}`);
      setShowModal(false);
      
    } catch (error) {
      console.log('Error creating CSV:', error);
      Alert.alert('Error', 'Gagal membuat file CSV!');
    }
  };

  return (
    <View style={styles.container} edges={[]}>
    {/* HEADER */}
      <View style={{
        padding:20,
        backgroundColor:colors.primary,
        flexDirection:'row',
        justifyContent:'space-between',
        alignItems:'center',
        borderBottomEndRadius:20,
        borderBottomStartRadius:20,
      }}>
     <View>
      <Text style={{
          fontFamily:fonts.primary[600],
          color:colors.white,
          fontSize:20,
      }}>Selamat Datang,</Text>
       <Text style={{
          fontFamily:fonts.primary[50],
          color:colors.white,
          fontSize:16,
      }}>Aplikasi Identifikasi Aset</Text>
     </View>

     <View style={{
      padding:2,
      backgroundColor:colors.white,
      borderRadius:50,
     }}>
      <Image style={{
        width:50,
        height:50,
      }} source={require('../../assets/logo.png')}/>
     </View>

      </View>
       {/* END HEADER */}


       {/* MENU  */}
       <View style={{
        padding:20,
        marginTop:20,
        flex:1,
        justifyContent:'center',
       }}>

       {/* MENU PROFILE */}
       <TouchableOpacity 
         onPress={() => navigation.navigate('Profile')}
         activeOpacity={0.7}
       >
        <View style={{
          padding:30,
          borderRadius:20,
          backgroundColor:colors.secondary,
          flexDirection:'row',
          alignItems:'center',
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 3,
          },
          shadowOpacity: 0.27,
          shadowRadius: 4.65,
          elevation: 6,
          marginBottom:25,
          minHeight:110,
        }}>
          <View style={{
            backgroundColor:colors.primary,
            padding:18,
            borderRadius:15,
            marginRight:20,
          }}>
            <Icon 
              name="person" 
              type="ionicon" 
              color={colors.white} 
              size={40}
            />
          </View>
          <View style={{flex:1}}>
            <Text style={{
              fontFamily:fonts.primary[600],
              fontSize:22,
              color:colors.primary,
              marginBottom:5,
            }}>Profile</Text>
            <Text style={{
              fontFamily:fonts.primary[400],
              fontSize:14,
              color:colors.primary,
              opacity:0.7,
              lineHeight:20,
            }}>Lihat dan edit profil Anda</Text>
          </View>
          <Icon 
            name="chevron-forward" 
            type="ionicon" 
            color={colors.primary} 
            size={28}
          />
        </View>
       </TouchableOpacity>

       {/* MENU INPUT ASSET */}
       <TouchableOpacity 
         onPress={() => navigation.navigate('InputAset')}
         activeOpacity={0.7}
       >
        <View style={{
          padding:30,
          borderRadius:20,
          backgroundColor:colors.secondary,
          flexDirection:'row',
          alignItems:'center',
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 3,
          },
          shadowOpacity: 0.27,
          shadowRadius: 4.65,
          elevation: 6,
          marginBottom:25,
          minHeight:110,
        }}>
          <View style={{
            backgroundColor:colors.primary,
            padding:18,
            borderRadius:15,
            marginRight:20,
          }}>
            <Icon 
              name="add-circle" 
              type="ionicon" 
              color={colors.white} 
              size={40}
            />
          </View>
          <View style={{flex:1}}>
            <Text style={{
              fontFamily:fonts.primary[600],
              fontSize:22,
              color:colors.primary,
              marginBottom:5,
            }}>Input Asset</Text>
            <Text style={{
              fontFamily:fonts.primary[400],
              fontSize:14,
              color:colors.primary,
              opacity:0.7,
              lineHeight:20,
            }}>Tambahkan data aset baru</Text>
          </View>
          <Icon 
            name="chevron-forward" 
            type="ionicon" 
            color={colors.primary} 
            size={28}
          />
        </View>
       </TouchableOpacity>

       {/* MENU DOWNLOAD HASIL */}
       <TouchableOpacity 
         onPress={() => setShowModal(true)}
         activeOpacity={0.7}
       >
        <View style={{
          padding:30,
          borderRadius:20,
          backgroundColor:colors.secondary,
          flexDirection:'row',
          alignItems:'center',
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 3,
          },
          shadowOpacity: 0.27,
          shadowRadius: 4.65,
          elevation: 6,
          minHeight:110,
        }}>
          <View style={{
            backgroundColor:colors.primary,
            padding:18,
            borderRadius:15,
            marginRight:20,
          }}>
            <Icon 
              name="download" 
              type="ionicon" 
              color={colors.white} 
              size={40}
            />
          </View>
          <View style={{flex:1}}>
            <Text style={{
              fontFamily:fonts.primary[600],
              fontSize:22,
              color:colors.primary,
              marginBottom:5,
            }}>Download Hasil</Text>
            <Text style={{
              fontFamily:fonts.primary[400],
              fontSize:14,
              color:colors.primary,
              opacity:0.7,
              lineHeight:20,
            }}>Unduh laporan data aset</Text>
          </View>
          <Icon 
            name="chevron-forward" 
            type="ionicon" 
            color={colors.primary} 
            size={28}
          />
        </View>
       </TouchableOpacity>

       </View>
       {/* END MENU */}

       {/* MODAL EDIT DESKRIPSI */}
       <Modal
        visible={showModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}>
          <ScrollView style={{ width: '100%' }} contentContainerStyle={{ alignItems: 'center' }}>
            <View style={{
              backgroundColor: colors.white,
              borderRadius: 20,
              padding: 25,
              width: '95%',
              maxWidth: 500,
              marginVertical: 20,
            }}>
              <Text style={{
                fontFamily: fonts.primary[600],
                fontSize: 20,
                color: colors.primary,
                marginBottom: 25,
              }}>Edit Deskripsi Jawaban</Text>

              {/* DESKRIPSI 1 YA */}
              <View style={{ marginBottom: 20 }}>
                <Text style={{
                  fontFamily: fonts.primary[600],
                  fontSize: 13,
                  color: colors.primary,
                  marginBottom: 10,
                }}>Deskripsi Jawaban 1 (Ya):</Text>
                <TextInput
                  style={{
                    borderWidth: 1,
                    borderColor: '#E0E0E0',
                    borderRadius: 10,
                    padding: 13,
                    fontFamily: fonts.primary[400],
                    fontSize: 12,
                    color: colors.primary,
                    textAlignVertical: 'top',
                    minHeight: 80,
                  }}
                  placeholder="Masukkan deskripsi jawaban 1"
                  value={deskripsi1Ya}
                  onChangeText={setDeskripsi1Ya}
                  multiline={true}
                  numberOfLines={4}
                />
              </View>

              {/* DESKRIPSI 2 YA */}
              <View style={{ marginBottom: 20 }}>
                <Text style={{
                  fontFamily: fonts.primary[600],
                  fontSize: 13,
                  color: colors.primary,
                  marginBottom: 10,
                }}>Deskripsi Jawaban 2 (Ya):</Text>
                <TextInput
                  style={{
                    borderWidth: 1,
                    borderColor: '#E0E0E0',
                    borderRadius: 10,
                    padding: 15,
                    fontFamily: fonts.primary[400],
                    fontSize: 12,
                    color: colors.primary,
                    textAlignVertical: 'top',
                    minHeight: 100,
                  }}
                  placeholder="Masukkan deskripsi jawaban 2"
                  value={deskripsi2Ya}
                  onChangeText={setDeskripsi2Ya}
                  multiline={true}
                  numberOfLines={5}
                />
              </View>

              {/* DESKRIPSI 3 TIDAK */}
              <View style={{ marginBottom: 25 }}>
                <Text style={{
                  fontFamily: fonts.primary[600],
                  fontSize: 15,
                  color: colors.primary,
                  marginBottom: 10,
                }}>Deskripsi Jawaban 3 (Tidak):</Text>
                <TextInput
                  style={{
                    borderWidth: 1,
                    borderColor: '#E0E0E0',
                    borderRadius: 10,
                    padding: 15,
                    fontFamily: fonts.primary[400],
                    fontSize: 12,
                    color: colors.primary,
                    textAlignVertical: 'top',
                    minHeight: 80,
                  }}
                  placeholder="Masukkan deskripsi jawaban 3"
                  value={deskripsi3Tidak}
                  onChangeText={setDeskripsi3Tidak}
                  multiline={true}
                  numberOfLines={4}
                />
              </View>

              {/* TOMBOL */}
            {/* TOMBOL */}
<View style={{
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginTop: 10,
  alignItems:'center'
}}>
  <TouchableOpacity onPress={() => setShowModal(false)} activeOpacity={0.7}>
    <View style={{
      width: 100,
      padding: 12,
      backgroundColor: colors.white,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: colors.secondary,
    }}>
      <Text style={{
        fontFamily: fonts.primary[600],
        textAlign: 'center',
        fontSize: 12,
        color: colors.secondary,
      }}>Batal</Text>
    </View>
  </TouchableOpacity>

  <TouchableOpacity onPress={handleDownloadCSV} activeOpacity={0.7}>
    <View style={{
      width: 120,
      padding: 12,
      backgroundColor: colors.secondary,
      borderRadius: 10,
    }}>
      <Text style={{
        fontFamily: fonts.primary[600],
        textAlign: 'center',
        fontSize: 12,
        color: colors.white,
      }}>Download CSV</Text>
    </View>
  </TouchableOpacity>
</View>

            </View>
          </ScrollView>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, 
    backgroundColor: '#FFFFFF', 
     },
 
});