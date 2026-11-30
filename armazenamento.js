import AsyncStorage from '@react-native-async-storage/async-storage';

const chave = 'coleta-facil-bv:dias';

export async function carregarColetas() {
  const dados = await AsyncStorage.getItem(chave);
  if (dados === null) return { comum: [], reciclavel: [] };

  const coletas = JSON.parse(dados);
  const listas = [coletas?.comum, coletas?.reciclavel];
  const valido = listas.every((dias) =>
    Array.isArray(dias) && dias.every((dia) => Number.isInteger(dia) && dia >= 0 && dia <= 6)
  );
  if (!valido) throw new Error('Dias de coleta inválidos');

  return coletas;
}

export async function salvarColetas(coletas) {
  await AsyncStorage.setItem(chave, JSON.stringify(coletas));
}
