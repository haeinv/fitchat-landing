// ============================================================
// Google Apps Script - FitChat 랜딩페이지 자료신청 폼 → 구글시트
//
// 구글시트 ID: OTg5Yos6-cH3jNSF84PJg2uI0FjqrA3BiZVpTH8
//
// 폼 필드 매핑:
//   name      → 성함
//   email     → 이메일
//   phone     → 전화번호
//   center    → 센터명
//   timestamp → 신청일시 (자동)
//
// 사용법:
// 1. 구글시트(OTg5Yos6-cH3jNSF84PJg2uI0FjqrA3BiZVpTH8)에서
//    확장 프로그램 > Apps Script를 클릭합니다
// 2. 아래 코드를 전체 붙여넣고 저장합니다
// 3. 배포 > 새 배포 > 웹 앱으로 배포합니다
//    - 실행 대상: 나
//    - 액세스 권한: 모든 사용자
// 4. 배포된 URL을 .env.local의 NEXT_PUBLIC_APPS_SCRIPT_URL에 입력합니다
// ============================================================

function getSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheets()[0];
}

function doPost(e) {
  try {
    var sheet = getSheet();
    var data = JSON.parse(e.postData.contents);

    // 첫 번째 행이 비어있으면 헤더 추가
    if (sheet.getLastRow() === 0) {
      var headers = ['성함', '이메일', '전화번호', '센터명', '신청일시', '소스'];
      sheet.appendRow(headers);
      // 헤더 행 스타일링
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#13ec92');
    }

    // 폼 데이터 기록
    var newRow = sheet.getLastRow() + 1;
    var rowData = [
      data.name || '',
      data.email || '',
      data.phone || '',
      data.center || '',
      data.timestamp || new Date().toISOString(),
      'landing-page'
    ];
    sheet.getRange(newRow, 1, 1, rowData.length).setValues([rowData]);
    // 전화번호 열(3번째)을 텍스트 형식으로 지정 (앞자리 0 유지)
    sheet.getRange(newRow, 3).setNumberFormat('@');

    // 열 너비 자동 조정
    sheet.autoResizeColumns(1, 6);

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
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'FitChat 자료신청 API 정상 작동 중' }))
    .setMimeType(ContentService.MimeType.JSON);
}

// 초기 설정 - 한 번만 실행하면 됩니다
function setupSheet() {
  var sheet = getSheet();
  var headers = ['성함', '이메일', '전화번호', '센터명', '신청일시', '소스'];
  sheet.appendRow(headers);
  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#13ec92');
  // 전화번호 열(C열) 전체를 텍스트 형식으로 지정
  sheet.getRange('C:C').setNumberFormat('@');
  sheet.autoResizeColumns(1, headers.length);
  sheet.setFrozenRows(1);
}
