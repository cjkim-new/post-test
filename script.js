const url =
  "http://openapi.epost.go.kr/postal/retrieveNewAdressAreaCdSearchAllService/retrieveNewAdressAreaCdSearchAllService/getNewAddressListAreaCdSearchAll";
const serviceKey =
  "bdcaf77f49b3dca4a3dd43ea75403de9e5b154b775c0b4132fc7e0a56b49f6ea";

const keywordInput = document.getElementById("keyword");
const searchBtn = document.getElementById("searchBtn");
const statusEl = document.getElementById("status");
const resultBody = document.getElementById("resultBody");

function setStatus(message, color) {
  statusEl.textContent = message;
  statusEl.style.color = color || "#334155";
}

function textByTag(parent, tags) {
  for (var i = 0; i < tags.length; i += 1) {
    var node = parent.querySelector(tags[i]);
    if (node && node.textContent.trim()) {
      return node.textContent.trim();
    }
  }
  return "";
}

function renderRows(rows) {
  if (!rows.length) {
    resultBody.innerHTML =
      '<tr><td colspan="3" class="empty-row">검색 결과가 없습니다.</td></tr>';
    return;
  }

  var html = "";
  for (var i = 0; i < rows.length; i += 1) {
    html +=
      "<tr>" +
      "<td>" +
      (rows[i].postcode || "-") +
      "</td>" +
      "<td>" +
      (rows[i].roadAddress || "-") +
      "</td>" +
      "<td>" +
      (rows[i].jibunAddress || "-") +
      "</td>" +
      "</tr>";
  }
  resultBody.innerHTML = html;
}

function extractRows(xml) {
  var successYN = textByTag(xml, ["successYN", "successYn"]);
  var returnCode = textByTag(xml, ["returnCode"]);
  var errMsg = textByTag(xml, ["errMsg"]);

  if (successYN === "N" || (returnCode && returnCode !== "0")) {
    throw new Error(errMsg || "API 요청 실패");
  }

  var rowNodes = xml.querySelectorAll(
    "newAddressListAreaCdSearchAll, newAddressList, item"
  );
  var rows = [];

  for (var i = 0; i < rowNodes.length; i += 1) {
    rows.push({
      postcode: textByTag(rowNodes[i], ["zipNo", "zipno", "postCd", "postcode"]),
      roadAddress: textByTag(rowNodes[i], ["lnmAdres", "rnAdres", "roadAddr"]),
      jibunAddress: textByTag(rowNodes[i], ["jibunAdres", "jibunAddr"]),
    });
  }
  return rows;
}

function requestAddress(keyword) {
  var xhr = new XMLHttpRequest();
  var queryParams = "?" + encodeURIComponent("serviceKey") + "=" + serviceKey;
  queryParams +=
    "&" + encodeURIComponent("srchwrd") + "=" + encodeURIComponent(keyword);
  queryParams +=
    "&" + encodeURIComponent("countPerPage") + "=" + encodeURIComponent("10");
  queryParams +=
    "&" + encodeURIComponent("currentPage") + "=" + encodeURIComponent("1");

  xhr.open("GET", url + queryParams);
  xhr.onreadystatechange = function () {
    if (xhr.readyState !== 4) return;

    if (xhr.status !== 200) {
      setStatus("요청 실패: HTTP " + xhr.status, "#d14343");
      renderRows([]);
      searchBtn.disabled = false;
      return;
    }

    try {
      var xml = xhr.responseXML;
      if (!xml) {
        xml = new DOMParser().parseFromString(xhr.responseText, "text/xml");
      }
      var rows = extractRows(xml);
      renderRows(rows);
      setStatus("조회 완료: " + rows.length + "건", "#166534");
    } catch (error) {
      renderRows([]);
      setStatus("오류: " + error.message, "#d14343");
    }
    searchBtn.disabled = false;
  };

  xhr.send("");
}

function handleSearch() {
  var keyword = keywordInput.value.trim();
  if (!keyword) {
    setStatus("검색어를 입력해 주세요.", "#d14343");
    keywordInput.focus();
    return;
  }

  searchBtn.disabled = true;
  setStatus("검색 중입니다...");
  requestAddress(keyword);
}

searchBtn.addEventListener("click", handleSearch);
keywordInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") handleSearch();
});
