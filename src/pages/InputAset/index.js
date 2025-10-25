import { View, Text, ScrollView, TouchableNativeFeedback, ActivityIndicator, Modal } from 'react-native'
import React, { useState } from 'react'
import { colors, fonts } from '../../utils'
import { MyHeader, MyInput, MyRadio } from '../../components'
import AsyncStorage from '@react-native-async-storage/async-storage'

export default function InputAset({navigation}) {
  const [kodeAset, setKodeAset] = useState('');
  const [namaAset, setNamaAset] = useState('');
  const [jawaban1, setJawaban1] = useState('');
  const [jawaban2, setJawaban2] = useState('');
  const [jawaban3, setJawaban3] = useState('');
  const [jawaban4, setJawaban4] = useState('');
  const [loadingButton, setLoadingButton] = useState(false);
  const [buttonSuccess, setButtonSuccess] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [hasilKlasifikasi, setHasilKlasifikasi] = useState('');

  // Logic untuk menampilkan pertanyaan berdasarkan jawaban sebelumnya
  const showQuestion2 = jawaban1 === 'tidak';
  const showQuestion3 = jawaban2 === 'tidak';
  const showQuestion4 = jawaban3 === 'ya';

  // Fungsi untuk menentukan klasifikasi aset
  const getKlasifikasi = () => {
    if (jawaban1 === 'ya') {
      return 'Properti merupakan Persediaan';
    } else if (jawaban2 === 'ya') {
      return 'Properti merupakan Aset Tetap';
    } else if (jawaban3 === 'tidak') {
      return 'Properti merupakan Aset Investasi';
    } else if (jawaban4 === 'ya') {
      return 'Properti merupakan Aset Investasi';
    } else if (jawaban4 === 'tidak') {
      return 'Properti merupakan Aset Tetap';
    }
    return '';
  };

  const handleSimpan = async () => {
    // Validasi input
    if (kodeAset === '' || namaAset === '') {
      Alert.alert('Perhatian', 'Mohon lengkapi Kode dan Nama Aset!');
      return;
    }

    // Validasi jawaban berdasarkan flow
    if (jawaban1 === '') {
      Alert.alert('Perhatian', 'Mohon jawab pertanyaan 1!');
      return;
    }

    if (jawaban1 === 'tidak' && jawaban2 === '') {
      Alert.alert('Perhatian', 'Mohon jawab pertanyaan 2!');
      return;
    }

    if (jawaban2 === 'tidak' && jawaban3 === '') {
      Alert.alert('Perhatian', 'Mohon jawab pertanyaan 3!');
      return;
    }

    if (jawaban3 === 'ya' && jawaban4 === '') {
      Alert.alert('Perhatian', 'Mohon jawab pertanyaan 4!');
      return;
    }

    // Mulai loading
    setLoadingButton(true);

    const klasifikasi = getKlasifikasi();

    const newAset = {
      id: Date.now().toString(),
      kodeAset: kodeAset,
      namaAset: namaAset,
      jawaban1: jawaban1,
      jawaban2: jawaban2,
      jawaban3: jawaban3,
      jawaban4: jawaban4,
      klasifikasi: klasifikasi,
      tanggal: new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    try {
      // Simulasi delay untuk loading
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Ambil data lama
      const savedData = await AsyncStorage.getItem('listAset');
      const listAset = savedData ? JSON.parse(savedData) : [];
      
      // Tambah data baru
      const updatedList = [...listAset, newAset];
      
      // Simpan ke storage
      await AsyncStorage.setItem('listAset', JSON.stringify(updatedList));
      
      // Ubah ke success
      setLoadingButton(false);
      setButtonSuccess(true);
      setHasilKlasifikasi(klasifikasi);
      
      // Tampilkan modal setelah delay
      setTimeout(() => {
        setShowModal(true);
      }, 800);
      
    } catch (error) {
      console.log('Error saving data:', error);
      setLoadingButton(false);
      Alert.alert('Error', 'Gagal menyimpan data!');
    }
  };

  const handleInputLagi = () => {
    setShowModal(false);
    setButtonSuccess(false);
    // Reset form
    setKodeAset('');
    setNamaAset('');
    setJawaban1('');
    setJawaban2('');
    setJawaban3('');
    setJawaban4('');
  };

  const handleSelesai = () => {
    setShowModal(false);
    setButtonSuccess(false);
    navigation.goBack();
  };

  return (
    <View style={{
      flex: 1,
      backgroundColor: colors.white
    }}>
      <MyHeader title="Input Asset" />

      <ScrollView>
        <View style={{
          padding: 20,
        }}>

          <Text style={{
            fontFamily: fonts.primary[600],
            fontSize: 20,
            color: colors.secondary,
            marginBottom: 20,
          }}>Data Aset</Text>

          <MyInput
            label="Kode Aset"
            placeholder="Masukkan kode aset"
            value={kodeAset}
            onChangeText={setKodeAset}
            editable={!loadingButton && !buttonSuccess}
          />

          <MyInput
            label="Nama Aset"
            placeholder="Masukkan nama aset"
            value={namaAset}
            onChangeText={setNamaAset}
            editable={!loadingButton && !buttonSuccess}
          />

          {/* DECISION 1 */}
          <View style={{
            marginTop: 30,
            padding: 15,
            backgroundColor: colors.secondary + '20',
            borderRadius: 10,
            borderLeftWidth: 4,
            borderLeftColor: colors.primary,
          }}>
            <Text style={{
              fontFamily: fonts.primary[600],
              fontSize: 15,
              color: colors.primary,
              marginBottom: 15,
              lineHeight: 22,
            }}>
              1. Apakah properti dijual dan/atau disewakan dalam rangka pelayanan kepada masyarakat?
            </Text>

            <MyRadio
              label="Ya"
              selected={jawaban1 === 'ya'}
              onPress={() => {
                setJawaban1('ya');
                setJawaban2('');
                setJawaban3('');
                setJawaban4('');
              }}
            />

            <MyRadio
              label="Tidak"
              selected={jawaban1 === 'tidak'}
              onPress={() => setJawaban1('tidak')}
            />
          </View>

          {/* DECISION 2 - Muncul jika jawaban 1 = Tidak */}
          {showQuestion2 && (
            <View style={{
              marginTop: 20,
              padding: 15,
              backgroundColor: colors.secondary + '20',
              borderRadius: 10,
              borderLeftWidth: 4,
              borderLeftColor: colors.primary,
            }}>
              <Text style={{
                fontFamily: fonts.primary[600],
                fontSize: 15,
                color: colors.primary,
                marginBottom: 15,
                lineHeight: 22,
              }}>
                2. Apakah properti digunakan dalam kegiatan pemerintahan dimanfaatkan oleh masyarakat umum, dalam produksi atau penyediaan barang/jasa, atau untuk tujuan administratif?
              </Text>

              <MyRadio
                label="Ya"
                selected={jawaban2 === 'ya'}
                onPress={() => {
                  setJawaban2('ya');
                  setJawaban3('');
                  setJawaban4('');
                }}
              />

              <MyRadio
                label="Tidak"
                selected={jawaban2 === 'tidak'}
                onPress={() => setJawaban2('tidak')}
              />
            </View>
          )}

          {/* DECISION 3 - Muncul jika jawaban 2 = Tidak */}
          {showQuestion3 && (
            <View style={{
              marginTop: 20,
              padding: 15,
              backgroundColor: colors.secondary + '20',
              borderRadius: 10,
              borderLeftWidth: 4,
              borderLeftColor: colors.primary,
            }}>
              <Text style={{
                fontFamily: fonts.primary[600],
                fontSize: 15,
                color: colors.primary,
                marginBottom: 15,
                lineHeight: 22,
              }}>
                3. Apakah pelaporan aset/properti tersebut tergabung dengan pelaporan aset tetap?
              </Text>

              <MyRadio
                label="Ya"
                selected={jawaban3 === 'ya'}
                onPress={() => setJawaban3('ya')}
              />

              <MyRadio
                label="Tidak"
                selected={jawaban3 === 'tidak'}
                onPress={() => {
                  setJawaban3('tidak');
                  setJawaban4('');
                }}
              />
            </View>
          )}

          {/* DECISION 4 - Muncul jika jawaban 3 = Ya */}
          {showQuestion4 && (
            <View style={{
              marginTop: 20,
              padding: 15,
              backgroundColor: colors.secondary + '20',
              borderRadius: 10,
              borderLeftWidth: 4,
              borderLeftColor: colors.primary,
            }}>
              <Text style={{
                fontFamily: fonts.primary[600],
                fontSize: 15,
                color: colors.primary,
                marginBottom: 15,
                lineHeight: 22,
              }}>
                4. Apakah nilai bagian properti tersebut lebih signifikan dibandingkan nilai aset tetapnya?
              </Text>

              <MyRadio
                label="Ya"
                selected={jawaban4 === 'ya'}
                onPress={() => setJawaban4('ya')}
              />

              <MyRadio
                label="Tidak"
                selected={jawaban4 === 'tidak'}
                onPress={() => setJawaban4('tidak')}
              />
            </View>
          )}

          {/* TOMBOL SIMPAN */}
          <TouchableNativeFeedback
            onPress={handleSimpan}
            disabled={loadingButton || buttonSuccess}
          >
            <View style={{
              padding: 15,
              backgroundColor: buttonSuccess ? colors.success : (loadingButton ? colors.primary : colors.secondary),
              borderRadius: 10,
              marginTop: 30,
              marginBottom: 20,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              {loadingButton ? (
                <>
                  <ActivityIndicator color={colors.white} size="small" style={{ marginRight: 10 }} />
                  <Text style={{
                    fontFamily: fonts.primary[600],
                    textAlign: 'center',
                    fontSize: 18,
                    color: colors.white,
                  }}>Loading...</Text>
                </>
              ) : buttonSuccess ? (
                <Text style={{
                  fontFamily: fonts.primary[600],
                  textAlign: 'center',
                  fontSize: 18,
                  color: colors.white,
                }}>✓ Berhasil disimpan!</Text>
              ) : (
                <Text style={{
                  fontFamily: fonts.primary[600],
                  textAlign: 'center',
                  fontSize: 18,
                  color: colors.primary,
                }}>Simpan</Text>
              )}
            </View>
          </TouchableNativeFeedback>

        </View>
      </ScrollView>

 {/* MODAL KLASIFIKASI BERHASIL */}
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
    <View style={{
      backgroundColor: colors.white,
      borderRadius: 20,
      padding: 35,
      width: '90%',
      maxWidth: 400,
    }}>
      <Text style={{
        fontFamily: fonts.primary[600],
        fontSize: 20,
        color: colors.secondary,
        textAlign: 'center',
        marginBottom: 30,
      }}>Klasifikasi Berhasil!</Text>

      {/* KODE ASET */}
      <View style={{ marginBottom: 20 }}>
        <Text style={{
          fontFamily: fonts.primary[400],
          fontSize: 14,
          color: colors.primary,
          marginBottom: 5,
        }}>Kode Aset:</Text>
        <Text style={{
          fontFamily: fonts.primary[600],
          fontSize: 16,
          color: colors.primary,
        }}>{kodeAset}</Text>
      </View>

      {/* NAMA ASET */}
      <View style={{ marginBottom: 20 }}>
        <Text style={{
          fontFamily: fonts.primary[400],
          fontSize: 14,
          color: colors.primary,
          marginBottom: 5,
        }}>Nama Aset:</Text>
        <Text style={{
          fontFamily: fonts.primary[600],
          fontSize: 16,
          color: colors.primary,
        }}>{namaAset}</Text>
      </View>

      {/* HASIL KLASIFIKASI */}
      <View style={{ marginBottom: 35 }}>
        <Text style={{
          fontFamily: fonts.primary[400],
          fontSize: 14,
          color: colors.primary,
          marginBottom: 10,
        }}>Hasil Klasifikasi:</Text>
        <View style={{
          backgroundColor: colors.secondary + '30',
          padding: 15,
          borderRadius: 10,
        }}>
          <Text style={{
            fontFamily: fonts.primary[600],
            fontSize: 15,
            color: colors.secondary,
            textAlign: 'center',
            lineHeight: 22,
          }}>{hasilKlasifikasi}</Text>
        </View>
      </View>

      {/* TOMBOL */}
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
      }}>
        <TouchableNativeFeedback onPress={handleInputLagi}>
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
            }}>Input Lagi</Text>
          </View>
        </TouchableNativeFeedback>

        <TouchableNativeFeedback onPress={handleSelesai}>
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
            }}>Selesai</Text>
          </View>
        </TouchableNativeFeedback>
      </View>

    </View>
  </View>
</Modal>
    </View>
  )
}