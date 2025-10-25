import { View, Text, ScrollView, TouchableNativeFeedback, Modal, TextInput, Alert } from 'react-native'
import React, { useState, useEffect } from 'react'
import { colors, fonts } from '../../utils'
import { MyHeader } from '../../components'
import AsyncStorage from '@react-native-async-storage/async-storage'
import RNFS from 'react-native-fs'
import Share from 'react-native-share'

export default function DownloadHasil({navigation}) {
  const [listAset, setListAset] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [deskripsi1Ya, setDeskripsi1Ya] = useState('Properti dijual dan atau diserahkan dalam rangka pelayanan kepada masyarakat');
  const [deskripsi2Ya, setDeskripsi2Ya] = useState('Properti digunakan dalam kegiatan pemerintahan dimanfaatkan oleh masyarakat umum, dalam produksi atau penyediaan barang atau jasa atau untuk tujuan administratif');
  const [deskripsi3Tidak, setDeskripsi3Tidak] = useState('Tidak dijual dan dimanfaatkan kegiatan pemerintahan untuk umum dan administratif');

  useEffect(() => {
    loadData();
    loadDeskripsi();
  }, []);

  const loadData = async () => {
    try {
      const savedData = await AsyncStorage.getItem('listAset');
      if (savedData !== null) {
        setListAset(JSON.parse(savedData));
      }
    } catch (error) {
      console.log('Error loading data:', error);
    }
  };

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
      Alert.alert('Sukses', 'Deskripsi berhasil disimpan!');
    } catch (error) {
      console.log('Error saving deskripsi:', error);
      Alert.alert('Error', 'Gagal menyimpan deskripsi!');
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
    if (listAset.length === 0) {
      Alert.alert('Perhatian', 'Belum ada data aset untuk didownload!');
      return;
    }

    try {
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
    <View style={{
      flex: 1,
      backgroundColor: colors.white
    }}>
      <MyHeader title="Download Hasil" />

      <ScrollView>
        <View style={{
          padding: 20,
        }}>

          <Text style={{
            fontFamily: fonts.primary[600],
            fontSize: 20,
            color: colors.secondary,
            marginBottom: 10,
          }}>Data Aset Tersimpan</Text>

          <Text style={{
            fontFamily: fonts.primary[400],
            fontSize: 14,
            color: colors.primary,
            opacity: 0.7,
            marginBottom: 20,
          }}>Total: {listAset.length} aset</Text>

          {listAset.length === 0 ? (
            <View style={{
              alignItems: 'center',
              marginTop: 50,
            }}>
              <Text style={{
                fontFamily: fonts.primary[400],
                fontSize: 14,
                color: colors.primary,
                opacity: 0.5,
              }}>Belum ada data aset tersimpan</Text>
            </View>
          ) : (
            listAset.map((item, index) => (
              <View key={item.id} style={{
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
                  marginBottom: 15,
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
                    fontSize: 13,
                    color: colors.primary,
                    opacity: 0.7,
                  }}>Kode Aset:</Text>
                  <Text style={{
                    fontFamily: fonts.primary[600],
                    fontSize: 16,
                    color: colors.primary,
                  }}>{item.kodeAset}</Text>
                </View>

                <View style={{ marginBottom: 10 }}>
                  <Text style={{
                    fontFamily: fonts.primary[400],
                    fontSize: 13,
                    color: colors.primary,
                    opacity: 0.7,
                  }}>Nama Aset:</Text>
                  <Text style={{
                    fontFamily: fonts.primary[600],
                    fontSize: 16,
                    color: colors.primary,
                  }}>{item.namaAset}</Text>
                </View>

                <View style={{
                  backgroundColor: colors.secondary + '20',
                  padding: 12,
                  borderRadius: 8,
                  marginTop: 5,
                }}>
                  <Text style={{
                    fontFamily: fonts.primary[600],
                    fontSize: 14,
                    color: colors.secondary,
                  }}>{item.klasifikasi}</Text>
                </View>
              </View>
            ))
          )}

          {/* TOMBOL DOWNLOAD */}
          <TouchableNativeFeedback onPress={() => setShowModal(true)}>
            <View style={{
              padding: 15,
              backgroundColor: colors.secondary,
              borderRadius: 10,
              marginTop: 20,
              marginBottom: 20,
            }}>
              <Text style={{
                fontFamily: fonts.primary[600],
                textAlign: 'center',
                fontSize: 18,
                color: colors.white,
              }}>Download CSV</Text>
            </View>
          </TouchableNativeFeedback>

        </View>
      </ScrollView>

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
                  fontSize: 15,
                  color: colors.primary,
                  marginBottom: 10,
                }}>Deskripsi Jawaban 1 (Ya):</Text>
                <TextInput
                  style={{
                    borderWidth: 1,
                    borderColor: '#E0E0E0',
                    borderRadius: 10,
                    padding: 15,
                    fontFamily: fonts.primary[400],
                    fontSize: 14,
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
                  fontSize: 15,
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
                    fontSize: 14,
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
                    fontSize: 14,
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
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}>
                <TouchableNativeFeedback onPress={() => setShowModal(false)}>
                  <View style={{
                    width: '48%',
                    padding: 14,
                    backgroundColor: colors.white,
                    borderRadius: 10,
                    borderWidth: 2,
                    borderColor: colors.secondary,
                  }}>
                    <Text style={{
                      fontFamily: fonts.primary[600],
                      textAlign: 'center',
                      fontSize: 15,
                      color: colors.secondary,
                    }}>Batal</Text>
                  </View>
                </TouchableNativeFeedback>

                <TouchableNativeFeedback onPress={() => {
                  saveDeskripsi();
                  handleDownloadCSV();
                }}>
                  <View style={{
                    width: '48%',
                    padding: 14,
                    backgroundColor: colors.secondary,
                    borderRadius: 10,
                  }}>
                    <Text style={{
                      fontFamily: fonts.primary[600],
                      textAlign: 'center',
                      fontSize: 15,
                      color: colors.white,
                    }}>Download CSV</Text>
                  </View>
                </TouchableNativeFeedback>
              </View>

            </View>
          </ScrollView>
        </View>
      </Modal>

    </View>
  )
}