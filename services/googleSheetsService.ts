import { TimePunch, PunchType, WorkedHours, ApiResponse } from '../types';

/*
 * =================================================================================================
 * |                     PASSO A PASSO: CONFIGURANDO O GOOGLE APPS SCRIPT (BACKEND)                |
 * =================================================================================================
 *
 * O aplicativo precisa de um "backend" para se comunicar com sua Planilha Google.
 * Você vai configurar isso usando o Google Apps Script, que é gratuito e roda nos servidores do Google.
 *
 * SIGA ESTES PASSOS COM ATENÇÃO:
 *
 * 1. ABRA SUA PLANILHA:
 *    Acesse a sua nova planilha e copie o ID dela da URL (o código longo entre /d/ e /edit).
 *
 * 2. ABRA O EDITOR DE SCRIPT:
 *    No menu superior, vá em "Extensões" > "Apps Script". Uma nova aba do navegador será aberta.
 *
 * 3. COLE O CÓDIGO ABAIXO:
 *    Apague todo o código que estiver na caixa de texto (geralmente uma função `myFunction`) e
 *    cole TODO o código que está dentro do bloco `/* --- CÓDIGO DO GOOGLE APPS SCRIPT --- * /` abaixo.
 *
 * 4. SALVE O PROJETO:
 *    Clique no ícone de disquete (Salvar projeto).
 *
 * 5. IMPLANTE O SCRIPT COMO UM APLICATIVO WEB:
 *    a. No canto superior direito, clique no botão azul "Implantar" e depois em "Nova implantação".
 *    b. Ao lado do ícone de engrenagem ("Selecionar tipo"), clique e escolha "App da Web".
 *    c. Na descrição, você pode colocar "Backend Pimenta da Terra".
 *    d. Em "Executar como", selecione "Eu".
 *    e. Em "Quem pode acessar", selecione "Qualquer pessoa". (IMPORTANTE: Isso permite que o app acesse a planilha sem pedir login).
 *    f. Clique no botão "Implantar".
 *
 * 6. AUTORIZE A EXECUÇÃO:
 *    a. O Google pedirá permissão para o script acessar sua planilha. Clique em "Autorizar acesso".
 *    b. Escolha sua conta do Google.
 *    c. Você pode ver um aviso "O Google não verificou este app". Isso é normal. Clique em "Avançado" e depois em "Acessar [nome do projeto] (não seguro)".
 *    d. Na próxima tela, role para baixo e clique em "Permitir".
 *
 * 7. COPIE A URL DO APP DA WEB:
 *    a. Após a implantação, uma janela aparecerá com a "URL do app da Web".
 *    b. Clique no botão "Copiar" ao lado dessa URL.
 *
 * 8. COLE A URL NO CÓDIGO DO APLICATIVO:
 *    a. Volte para este arquivo (`services/googleSheetsService.ts`).
 *    b. Substitua o valor da constante `APPS_SCRIPT_URL` (abaixo) pela URL que você acabou de copiar.
 *
 *    EXEMPLO:
 *    DE: const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';
 *    PARA: const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/ABC123XYZ.../exec';
 *
 *
 * SE VOCÊ ATUALIZAR O CÓDIGO DO SCRIPT NO FUTURO:
 * - Você deve fazer uma NOVA implantação.
 * - Clique em "Implantar" > "Gerenciar implantações".
 * - Selecione sua implantação ativa, clique no ícone de lápis (Editar).
 * - Em "Versão", escolha "Nova versão".
 * - Clique em "Implantar". A URL permanecerá a mesma.
 *
 */

/* --- CÓDIGO DO GOOGLE APPS SCRIPT --- (COPIE TUDO DAQUI PARA BAIXO ATÉ O FIM DO BLOCO) */
/*
  function doGet(e) {
    const SPREADSHEET_ID = '1tMVjWC7yJiXjffJC_EoPo93mqMUABy9MpGQLuqcGjUo';
    const action = e.parameter.action;
    let response;

    try {
      let ss;
      try {
        ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      } catch (err) {
        ss = SpreadsheetApp.getActiveSpreadsheet();
      }
      if (!ss) throw new Error("Spreadsheet not found. Check ID or if script is bound.");

      switch (action) {
        case 'getEmployees':
          response = createSuccessResponse(getEmployees(ss));
          break;
        case 'getPunchesForDay':
          const name = e.parameter.name;
          const date = e.parameter.date;
          response = createSuccessResponse(getPunchesForDay(ss, name, date));
          break;
        case 'getWorkedHours':
          response = createSuccessResponse(getWorkedHours(ss));
          break;
        case 'getRecentPunches':
          response = createSuccessResponse(getRecentPunches(ss));
          break;
        case 'getPunchesForEmployee':
          const empName = e.parameter.name;
          response = createSuccessResponse(getPunchesForEmployee(ss, empName));
          break;
        default:
          response = createErrorResponse('Invalid action specified');
      }
    } catch (error) {
      response = createErrorResponse(error.message);
    }
    return ContentService.createTextOutput(JSON.stringify(response)).setMimeType(ContentService.MimeType.JSON);
  }

  function doPost(e) {
    const SPREADSHEET_ID = '1tMVjWC7yJiXjffJC_EoPo93mqMUABy9MpGQLuqcGjUo';
    let response;
    try {
      const request = JSON.parse(e.postData.contents);
      const action = request.action;
      let ss;
      try {
        ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      } catch (err) {
        ss = SpreadsheetApp.getActiveSpreadsheet();
      }
      if (!ss) throw new Error("Spreadsheet not found. Check ID or if script is bound.");

      switch (action) {
        case 'recordTime':
          const payload = request.payload;
          response = createSuccessResponse(recordTime(ss, payload));
          break;
        case 'addEmployee':
          response = createSuccessResponse(addEmployee(ss, request.name));
          break;
        case 'deleteEmployee':
          response = createSuccessResponse(deleteEmployee(ss, request.name));
          break;
        case 'updatePunch':
          response = createSuccessResponse(updatePunch(ss, request.payload));
          break;
        case 'deletePunch':
          response = createSuccessResponse(deletePunch(ss, request.payload));
          break;
        default:
          response = createErrorResponse('Invalid action specified');
      }
    } catch (error) {
      response = createErrorResponse(error.message);
    }
    return ContentService.createTextOutput(JSON.stringify(response)).setMimeType(ContentService.MimeType.JSON);
  }

  function createSuccessResponse(data) { return { success: true, data: data }; }
  function createErrorResponse(message) { return { success: false, error: message }; }

  function getEmployees(ss) {
    const sheet = ss.getSheetByName('Colaboradores');
    if (!sheet) throw new Error("Sheet 'Colaboradores' not found.");
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) return [];
    return sheet.getRange(2, 1, lastRow - 1, 1).getValues().flat().filter(String);
  }

  function recordTime(ss, payload) {
    const { name, type, date, time } = payload;
    const sheet = ss.getSheetByName('Ponto');
    if (!sheet) throw new Error("Sheet 'Ponto' not found.");

    const columnMap = { 'Entrada': 4, 'Saída Almoço': 5, 'Entrada Almoço': 6, 'Saída': 7 };
    const targetColumn = columnMap[type];
    if (!targetColumn) throw new Error(`Invalid punch type: ${type}`);

    // Lock the script to prevent race conditions if two people clock in at the same time on a new day.
    const lock = LockService.getScriptLock();
    lock.waitLock(30000); // Wait up to 30 seconds.

    try {
      const data = sheet.getDataRange().getValues();
      let dateExists = false;
      // Check if any entry for the current date already exists. Start from the end for efficiency.
      for (let i = data.length - 1; i >= 1; i--) {
        const rowDate = data[i][0];
        const formattedRowDate = rowDate instanceof Date ? Utilities.formatDate(rowDate, ss.getSpreadsheetTimeZone(), "dd/MM/yyyy") : String(rowDate);
        if (formattedRowDate === date) {
          dateExists = true;
          break;
        }
      }

      // If it's the first punch of the day, populate the sheet with all employees for that date.
      // This pre-fills the names in Column C and the date in Column A.
      if (!dateExists) {
        const employees = getEmployees(ss);
        if (employees.length > 0) {
          const newRows = employees.map(employeeName => [date, '', employeeName, '', '', '', '']);
          const startRow = sheet.getLastRow() + 1;
          // Set all new rows in one operation for performance
          sheet.getRange(startRow, 1, newRows.length, newRows[0].length).setValues(newRows);

          // Find the last valid row in the original data to copy formulas from.
          let formulaSourceRow = -1;
          for (let i = data.length - 1; i >= 1; i--) {
            const formulaCheckRange = sheet.getRange(i + 1, 8, 1, 2);
            const formulasInCheck = formulaCheckRange.getFormulasR1C1();
            if (formulasInCheck[0][0] || formulasInCheck[0][1]) {
              formulaSourceRow = i + 1;
              break;
            }
          }
          
          // If a row with formulas was found, copy them to all new rows.
          if (formulaSourceRow !== -1) {
            const sourceRange = sheet.getRange(formulaSourceRow, 8, 1, 2);
            const destinationRange = sheet.getRange(startRow, 8, newRows.length, 2);
            sourceRange.copyTo(destinationRange);
          }
        }
      }
      
      // Now that rows are guaranteed to exist, find the correct one and update it.
      const updatedData = sheet.getDataRange().getValues();
      let targetRow = -1;
      const targetName = name.toString().trim().toLowerCase();

      for (let i = updatedData.length - 1; i >= 1; i--) {
        const rowDate = updatedData[i][0];
        const rowName = updatedData[i][2] ? updatedData[i][2].toString().trim().toLowerCase() : "";
        const formattedRowDate = rowDate instanceof Date ? Utilities.formatDate(rowDate, ss.getSpreadsheetTimeZone(), "dd/MM/yyyy") : String(rowDate);
        if (formattedRowDate === date && rowName === targetName) {
          targetRow = i + 1; // 1-based index
          break;
        }
      }

      if (targetRow !== -1) {
        sheet.getRange(targetRow, targetColumn).setValue(time);
      } else {
        // Fallback: If employee wasn't in the initial list, add them now.
        sheet.appendRow([date, '', name]);
        const newRowIndex = sheet.getLastRow();
        sheet.getRange(newRowIndex, targetColumn).setValue(time);
        if (newRowIndex > 2) {
          const sourceRange = sheet.getRange(newRowIndex - 1, 8, 1, 2);
          sourceRange.copyTo(sheet.getRange(newRowIndex, 8, 1, 2));
        }
      }

      return { type, time };

    } finally {
      lock.releaseLock();
    }
  }

  function getPunchesForDay(ss, name, date) {
    const sheet = ss.getSheetByName('Ponto');
    if (!sheet) throw new Error("Sheet 'Ponto' not found.");
    const data = sheet.getDataRange().getValues();
    const punches = [];
    const targetName = name.toString().trim().toLowerCase();

    for (let i = data.length - 1; i >= 1; i--) {
      const rowDate = data[i][0];
      const rowName = data[i][2] ? data[i][2].toString().trim().toLowerCase() : "";
      const formattedRowDate = rowDate instanceof Date ? Utilities.formatDate(rowDate, ss.getSpreadsheetTimeZone(), "dd/MM/yyyy") : String(rowDate);
      if (formattedRowDate === date && rowName === targetName) {
        const times = data[i].slice(3, 7); // Columns D, E, F, G
        const types = ['Entrada', 'Saída Almoço', 'Entrada Almoço', 'Saída'];
        
        times.forEach((timeValue, index) => {
          if (timeValue instanceof Date) {
            punches.push({ type: types[index], time: Utilities.formatDate(timeValue, ss.getSpreadsheetTimeZone(), "HH:mm") });
          } else if (timeValue) {
            punches.push({ type: types[index], time: String(timeValue) });
          }
        });
        break;
      }
    }
    return punches;
  }

  function getWorkedHours(ss) {
    const sheet = ss.getSheetByName('Horas trabalhadas');
    if (!sheet) throw new Error("Sheet 'Horas trabalhadas' not found.");
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) return [];
    const range = sheet.getRange(2, 1, lastRow - 1, 3);
    const values = range.getDisplayValues(); // Get formatted strings
    return values.map(row => ({ employee: row[0], monthYear: row[1], totalHours: row[2] }));
  }

  function getRecentPunches(ss) {
    const sheet = ss.getSheetByName('Ponto');
    if (!sheet) throw new Error("Sheet 'Ponto' not found.");
    const data = sheet.getDataRange().getValues();
    const allPunches = [];
    const types = ['Entrada', 'Saída Almoço', 'Entrada Almoço', 'Saída'];

    // Start from the last row and go backwards
    for (let i = data.length - 1; i >= 1; i--) {
      const rowDate = data[i][0];
      const rowName = data[i][2];
      const formattedRowDate = rowDate instanceof Date ? Utilities.formatDate(rowDate, ss.getSpreadsheetTimeZone(), "dd/MM/yyyy") : String(rowDate);
      
      const times = data[i].slice(3, 7); // Columns D, E, F, G
      
      // We want to add them in reverse order of the columns too if we want "most recent first"
      for (let j = times.length - 1; j >= 0; j--) {
        const timeValue = times[j];
        if (timeValue) {
          let formattedTime = "";
          if (timeValue instanceof Date) {
            formattedTime = Utilities.formatDate(timeValue, ss.getSpreadsheetTimeZone(), "HH:mm");
          } else {
            formattedTime = String(timeValue);
          }
          allPunches.push({
            employee: rowName,
            type: types[j],
            date: formattedRowDate,
            time: formattedTime
          });
          if (allPunches.length >= 200) break;
        }
      }
      if (allPunches.length >= 200) break;
    }
    
    return allPunches;
  }

  function getPunchesForEmployee(ss, name) {
    const sheet = ss.getSheetByName('Ponto');
    if (!sheet) throw new Error("Sheet 'Ponto' not found.");
    const data = sheet.getDataRange().getValues();
    const punches = [];
    const types = ['Entrada', 'Saída Almoço', 'Entrada Almoço', 'Saída'];
    const targetName = name.toString().trim().toLowerCase();

    for (let i = data.length - 1; i >= 1; i--) {
      const rowDate = data[i][0];
      const rowName = data[i][2] ? data[i][2].toString().trim().toLowerCase() : "";
      if (rowName === targetName) {
        const formattedDate = rowDate instanceof Date ? Utilities.formatDate(rowDate, ss.getSpreadsheetTimeZone(), "dd/MM/yyyy") : String(rowDate);
        const times = data[i].slice(3, 7);
        
        for (let j = 0; j < times.length; j++) {
          if (times[j]) {
            let formattedTime = "";
            if (times[j] instanceof Date) {
              formattedTime = Utilities.formatDate(times[j], ss.getSpreadsheetTimeZone(), "HH:mm");
            } else {
              formattedTime = String(times[j]);
            }
            punches.push({
              id: i + 1,
              col: j + 4,
              date: formattedDate,
              type: types[j],
              time: formattedTime
            });
            if (punches.length >= 20) return punches;
          }
        }
      }
    }
    return punches;
  }

  function addEmployee(ss, name) {
    const sheet = ss.getSheetByName('Colaboradores');
    if (!sheet) throw new Error("Sheet 'Colaboradores' not found.");
    sheet.appendRow([name]);
    return true;
  }

  function deleteEmployee(ss, name) {
    console.log("Tentando excluir colaborador: " + name);
    const sheet = ss.getSheetByName('Colaboradores');
    if (!sheet) throw new Error("Sheet 'Colaboradores' not found.");
    const data = sheet.getDataRange().getValues();
    const targetName = name.toString().trim().toLowerCase();
    for (let i = data.length - 1; i >= 1; i--) {
      const rowName = data[i][0] ? data[i][0].toString().trim().toLowerCase() : "";
      if (rowName === targetName) {
        console.log("Colaborador encontrado na linha " + (i + 1) + ". Excluindo...");
        sheet.deleteRow(i + 1);
        return true;
      }
    }
    console.log("Colaborador não encontrado: " + targetName);
    return false;
  }

  function updatePunch(ss, payload) {
    const { row, col, time } = payload;
    const sheet = ss.getSheetByName('Ponto');
    if (!sheet) throw new Error("Sheet 'Ponto' not found.");
    sheet.getRange(row, col).setValue(time);
    return true;
  }

  function deletePunch(ss, payload) {
    const { row, col } = payload;
    const sheet = ss.getSheetByName('Ponto');
    if (!sheet) throw new Error("Sheet 'Ponto' not found.");
    sheet.getRange(row, col).clearContent();
    return true;
  }

*/
/* --- FIM DO CÓDIGO DO GOOGLE APPS SCRIPT --- */


// =================================================================================================
// |    !!! IMPORTANTE !!!                                                                         |
// |    COLE A URL DO SEU NOVO APP DA WEB (OBTIDA NO PASSO 7) NA LINHA ABAIXO.              |
// =================================================================================================
const APPS_SCRIPT_URL: string = 'https://script.google.com/macros/s/AKfycbzagZl86nsXRp-imkwW92xDICp9raKL1wsXNqdeBGo-yyW3a14wO5M-IEOjTnyTH6M5/exec';

const validateUrl = () => {
  if (APPS_SCRIPT_URL === 'COLOQUE_A_URL_DO_SEU_SCRIPT_AQUI' || APPS_SCRIPT_URL === '' || !APPS_SCRIPT_URL.startsWith('https://')) {
    throw new Error('CONFIGURAÇÃO PENDENTE: Você precisa colar a URL do seu Google Apps Script na linha 413 do arquivo services/googleSheetsService.ts. Siga o passo a passo no topo do arquivo.');
  }
};

// Helper function to handle date formatting
const formatDate = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

// Helper function to handle time formatting
const formatTime = (date: Date): string => {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

export const getEmployees = async (): Promise<string[]> => {
  validateUrl();
  console.log('Buscando colaboradores em:', APPS_SCRIPT_URL);
  const response = await fetch(`${APPS_SCRIPT_URL}?action=getEmployees`);
  if (!response.ok) {
    throw new Error(`Erro na rede: ${response.status} ${response.statusText}`);
  }
  
  const text = await response.text();
  try {
    const result: ApiResponse<string[]> = JSON.parse(text);
    console.log('Resultado da busca:', result);
    if (result.success && result.data) {
      return result.data;
    }
    throw new Error(result.error || 'Falha ao buscar colaboradores');
  } catch (e) {
    console.error('Erro ao processar resposta do Google:', text);
    throw new Error('A resposta do Google não é um JSON válido. Verifique se o seu Script está publicado corretamente como "App da Web" e com acesso para "Qualquer pessoa".');
  }
};

export const getPunchesForDay = async (employeeName: string): Promise<TimePunch[]> => {
    const today = formatDate(new Date());
    const response = await fetch(`${APPS_SCRIPT_URL}?action=getPunchesForDay&name=${encodeURIComponent(employeeName)}&date=${encodeURIComponent(today)}`);
    if (!response.ok) {
        throw new Error('Network response was not ok');
    }
    const result: ApiResponse<TimePunch[]> = await response.json();
    if(result.success && result.data) {
        return result.data;
    }
    // Return empty array if no punches found, which is not an error
    if (!result.success && result.error?.includes("No records found")) {
        return [];
    }
    throw new Error(result.error || 'Failed to fetch punches');
};


export const recordTime = async (employeeName: string, punchType: PunchType): Promise<TimePunch> => {
  const now = new Date();
  const punchData = {
    name: employeeName,
    type: punchType,
    date: formatDate(now),
    time: formatTime(now),
  };

  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    // 'text/plain' is required for 'no-cors' mode with Apps Script redirects
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      action: 'recordTime',
      payload: punchData,
    }),
  });
  
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  
  const result: ApiResponse<TimePunch> = await response.json();

  if (result.success && result.data) {
    return result.data;
  }
  throw new Error(result.error || 'Failed to record time');
};


export const getWorkedHours = async (): Promise<WorkedHours[]> => {
  const response = await fetch(`${APPS_SCRIPT_URL}?action=getWorkedHours`);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  const result: ApiResponse<WorkedHours[]> = await response.json();
  if (result.success && result.data) {
    return result.data;
  }
  throw new Error(result.error || 'Failed to fetch worked hours');
};

export const addEmployee = async (name: string): Promise<boolean> => {
  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'addEmployee', name }),
  });
  const result: ApiResponse<boolean> = await response.json();
  if (result.success) return true;
  throw new Error(result.error || 'Failed to add employee');
};

export const deleteEmployee = async (name: string): Promise<boolean> => {
  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'deleteEmployee', name }),
  });
  const result: ApiResponse<boolean> = await response.json();
  if (result.success) return result.data ?? false;
  throw new Error(result.error || 'Failed to delete employee');
};

export const getPunchesForEmployee = async (name: string): Promise<any[]> => {
  const response = await fetch(`${APPS_SCRIPT_URL}?action=getPunchesForEmployee&name=${encodeURIComponent(name)}`);
  const result: ApiResponse<any[]> = await response.json();
  if (result.success && result.data) return result.data;
  throw new Error(result.error || 'Failed to fetch employee punches');
};

export const updatePunch = async (row: number, col: number, time: string): Promise<boolean> => {
  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'updatePunch', payload: { row, col, time } }),
  });
  const result: ApiResponse<boolean> = await response.json();
  if (result.success) return true;
  throw new Error(result.error || 'Failed to update punch');
};

export const deletePunch = async (row: number, col: number): Promise<boolean> => {
  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'deletePunch', payload: { row, col } }),
  });
  const result: ApiResponse<boolean> = await response.json();
  if (result.success) return true;
  throw new Error(result.error || 'Failed to delete punch');
};

export const getRecentPunches = async (): Promise<import('../types').HistoryPunch[]> => {
  const response = await fetch(`${APPS_SCRIPT_URL}?action=getRecentPunches`);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  const result: ApiResponse<import('../types').HistoryPunch[]> = await response.json();
  if (result.success && result.data) {
    return result.data;
  }
  throw new Error(result.error || 'Failed to fetch history');
};