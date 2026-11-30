import { cleanup, fireEvent, render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';
import { carregarColetas, salvarColetas } from '../armazenamento';

jest.setTimeout(15000);

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default
);

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 10, 30, 12));
});

afterEach(async () => {
  await cleanup();
  jest.useRealTimers();
});

test('cadastra pela tela e carrega os mesmos dias ao reabrir', async () => {
  await render(<App />);
  await fireEvent.press(await screen.findByRole('button', { name: 'Cadastrar dias' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Lixo comum: Segunda-feira' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Reciclável: Terça-feira' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar dias' }));

  expect(await screen.findByText('Hoje, 30/11')).toBeOnTheScreen();
  expect(screen.getByText('Terça-feira, 01/12')).toBeOnTheScreen();
  expect(await carregarColetas()).toEqual({ comum: [1], reciclavel: [2] });

  await screen.unmount();
  await render(<App />);
  expect(await screen.findByText('Hoje, 30/11')).toBeOnTheScreen();
  expect(screen.getByText('Terça-feira, 01/12')).toBeOnTheScreen();
});

test('edita os dias pela tela e mantém a alteração ao reabrir', async () => {
  await salvarColetas({ comum: [1], reciclavel: [2] });
  await render(<App />);
  await fireEvent.press(await screen.findByRole('button', { name: 'Editar dias' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Lixo comum: Segunda-feira' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Lixo comum: Sexta-feira' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar dias' }));

  expect(await screen.findByText('Sexta-feira, 04/12')).toBeOnTheScreen();
  expect(await carregarColetas()).toEqual({ comum: [5], reciclavel: [2] });
  await screen.unmount();
  await render(<App />);
  expect(await screen.findByText('Sexta-feira, 04/12')).toBeOnTheScreen();
});

test('cancelar a edição mantém os dias salvos', async () => {
  await salvarColetas({ comum: [1], reciclavel: [2] });
  await render(<App />);
  await fireEvent.press(await screen.findByRole('button', { name: 'Editar dias' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Lixo comum: Sexta-feira' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));

  expect(await screen.findByText('Hoje, 30/11')).toBeOnTheScreen();
  expect(await carregarColetas()).toEqual({ comum: [1], reciclavel: [2] });
  expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
});

test('permite remover todos os dias e reabrir com cadastro vazio', async () => {
  await salvarColetas({ comum: [1], reciclavel: [] });
  await render(<App />);
  await fireEvent.press(await screen.findByRole('button', { name: 'Editar dias' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Lixo comum: Segunda-feira' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar dias' }));

  expect(await screen.findByRole('button', { name: 'Cadastrar dias' })).toBeOnTheScreen();
  expect(await carregarColetas()).toEqual({ comum: [], reciclavel: [] });
  await screen.unmount();
  await render(<App />);
  expect(await screen.findByRole('button', { name: 'Cadastrar dias' })).toBeOnTheScreen();
  expect(screen.getAllByText('Nenhum dia cadastrado')).toHaveLength(2);
});

test('falha ao salvar mantém o rascunho e permite tentar novamente', async () => {
  await salvarColetas({ comum: [1], reciclavel: [] });
  await render(<App />);
  await fireEvent.press(await screen.findByRole('button', { name: 'Editar dias' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Reciclável: Terça-feira' }));
  AsyncStorage.setItem.mockRejectedValueOnce(new Error('Falha de gravação'));
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar dias' }));

  expect(await screen.findByRole('alert')).toHaveTextContent(/Não foi possível salvar/);
  expect(screen.getByRole('checkbox', { name: 'Reciclável: Terça-feira' })).toBeChecked();
  expect(await carregarColetas()).toEqual({ comum: [1], reciclavel: [] });

  await fireEvent.press(screen.getByRole('button', { name: 'Salvar dias' }));
  expect(await screen.findByText('Terça-feira, 01/12')).toBeOnTheScreen();
  expect(await carregarColetas()).toEqual({ comum: [1], reciclavel: [2] });
});

test('cadastro local inválido mostra erro sem quebrar a tela', async () => {
  const dados = JSON.stringify({ comum: null, reciclavel: [] });
  await AsyncStorage.setItem('coleta-facil-bv:dias', dados);
  await render(<App />);

  expect(await screen.findByText('Não foi possível carregar os dias salvos.')).toBeOnTheScreen();
  expect(await AsyncStorage.getItem('coleta-facil-bv:dias')).toBe(dados);
  await salvarColetas({ comum: [1], reciclavel: [] });
  await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
  expect(await screen.findByText('Hoje, 30/11')).toBeOnTheScreen();
});
