// ============================================================
// Google Apps Script - FitChat 챗봇 대화 로그 저장
//
// 사용법:
// 1. 새 구글시트를 만듭니다 (또는 기존 시트 사용)
// 2. 확장 프로그램 > Apps Script를 클릭합니다
// 3. 아래 코드를 전체 붙여넣고 저장합니다
// 4. setupSheet() 함수를 한 번 실행합니다
// 5. 배포 > 새 배포 > 웹 앱으로 배포합니다
//    - 실행 대상: 나
//    - 액세스 권한: 모든 사용자
// 6. 배포된 URL을 .env.local의 CHATBOT_LOG_URL에 입력합니다
// ============================================================

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var data = JSON.parse(e.postData.contents);

    // 첫 번째 행이 비어있으면 헤더 추가
    if (sheet.getLastRow() === 0) {
      var headers = ['일시', '세션ID', '사용자 메시지', 'AI 응답', '소스'];
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#13ec92');
      sheet.setFrozenRows(1);
    }

    var timestamp = new Date().toLocaleDateString('ko-KR', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    });

    sheet.appendRow([
      timestamp,
      data.sessionId || '',
      data.userMessage || '',
      data.aiResponse || '',
      'chatbot'
    ]);

    sheet.autoResizeColumns(1, 5);

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'FitChat 챗봇 로그 API 정상 작동 중' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function setupSheet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var headers = ['일시', '세션ID', '사용자 메시지', 'AI 응답', '소스'];
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#13ec92');
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, headers.length);
}
