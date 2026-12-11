import io
import os
import sys
import zipfile

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'server'))
from drive_and_doc_engine import (
    extract_docx_document,
    extract_pdf_document,
    parse_google_drive_url,
)
from fastapi.testclient import TestClient
from lumina_server import app
from math_verifier import verify_academic_calculation


def run_tests():
    # 1. Google Drive URL & SSRF Tests
    assert (
        parse_google_drive_url(
            'https://drive.google.com/file/d/18HFPAF8HCa6e7zfrxShP3YD8W6axlN_o/view'
        )['file_id']
        == '18HFPAF8HCa6e7zfrxShP3YD8W6axlN_o'
    )
    assert (
        parse_google_drive_url(
            'https://docs.google.com/document/d/18HFPAF8HCa6e7zfrxShP3YD8W6axlN_o/edit'
        )['is_google_doc']
        is True
    )
    assert 'error' in parse_google_drive_url('http://127.0.0.1:8000/etc/passwd')
    assert 'error' in parse_google_drive_url('https://evil.example.com/file/d/1234567890')
    print('[PASS] 1. Google Drive URL validation & SSRF protection')

    # 2. Benchmark IQTA Calculations Verification via SymPy
    p1 = verify_academic_calculation('photon_energy', {'wavelength_nm': 500})
    assert p1['verified'] and abs(p1['resultEv'] - 2.4797) < 0.01, p1
    p2 = verify_academic_calculation('de_broglie', {'voltage_v': 100})
    assert p2['verified'] and abs(p2['wavelengthNm'] - 0.12264) < 0.001, p2
    p3 = verify_academic_calculation('heisenberg_uncertainty', {'delta_x_m': 1e-10})
    assert p3['verified'] and abs(p3['deltaPMin'] - 5.272859e-25) < 1e-28, p3
    p4 = verify_academic_calculation('infinite_well', {'n': 1, 'length_m': 0.2e-9})
    assert p4['verified'] and abs(p4['energyEv'] - 9.401) < 0.05, p4
    p5 = verify_academic_calculation('qubit_normalization', {'alpha_re': 0.6, 'beta_im': 0.8})
    assert p5['verified'] and p5['normSum'] == 1.0, p5
    print('[PASS] 2. SymPy Verification on all IQTA Benchmark Numericals')

    # 3. Synthetic DOCX extraction test
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w') as zf:
        zf.writestr(
            'word/document.xml',
            '<?xml version="1.0"?>'
            '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            '<w:body>'
            '<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Quantum Superposition</w:t></w:r></w:p>'
            '<w:p><w:r><w:t>Qubit state equals alpha |0> + beta |1>.</w:t></w:r></w:p>'
            '</w:body></w:document>',
        )
    docx_res = extract_docx_document(buf.getvalue(), 'test_iqta.docx')
    assert docx_res['ok'] and '## Quantum Superposition' in docx_res['markdown'], docx_res
    print('[PASS] 3. Native DOCX XML/media extraction')

    # 4. FastAPI Security & Endpoint Tests
    client = TestClient(app)
    assert client.get('/health').status_code == 200
    r_forbidden = client.post(
        '/notes/import-drive',
        json={
            'url': 'https://drive.google.com/file/d/18HFPAF8HCa6e7zfrxShP3YD8W6axlN_o/view',
            'actor_role': 'user',
        },
    )
    assert r_forbidden.status_code == 403, r_forbidden.text
    r_math = client.post(
        '/notes/verify-math',
        json={'formula_kind': 'infinite_well', 'variables': {'n': 2, 'length_m': 0.2e-9}},
    )
    assert r_math.status_code == 200 and abs(r_math.json()['energyEv'] - 37.604) < 0.1, r_math.text
    print('[PASS] 4. FastAPI backend Founder RBAC 403 guard & SymPy REST API')

    # 5. Benchmark PDFs Check (IQTA_notes_LUMIXORA.pdf with images & LUMIXORA_IQTA_UNIT_1_COMPLETE.pdf)
    dl = os.path.join(os.path.expanduser('~'), 'Downloads')
    for fname in ['LUMIXORA_IQTA_UNIT_1_COMPLETE.pdf', 'IQTA_notes_LUMIXORA.pdf']:
        fp = os.path.join(dl, fname)
        if os.path.exists(fp):
            with open(fp, 'rb') as f:
                res = extract_pdf_document(f.read(), fname)
            print(
                f'[PASS] 5. Extracted {fname}: pages={res["pageCount"]}, '
                f'images={len(res["extractedImages"])}, warnings={len(res["warnings"])}'
            )

    print('ALL BACKEND & IQTA BENCHMARK TESTS PASSED!')


if __name__ == '__main__':
    run_tests()
