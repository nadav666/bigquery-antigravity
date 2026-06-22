from flask import Flask, render_template, jsonify
import requests
import xml.etree.ElementTree as ET

app = Flask(__name__)

BIGQUERY_NOTES_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def fetch_notes():
    try:
        resp = requests.get(BIGQUERY_NOTES_URL, timeout=10)
        resp.raise_for_status()
        root = ET.fromstring(resp.content)
        ns = {'atom': 'http://www.w3.org/2005/Atom'}
        entries = []
        for entry in root.findall('atom:entry', ns):
            title = entry.find('atom:title', ns).text or ''
            link_elem = entry.find('atom:link', ns)
            link = link_elem.attrib.get('href') if link_elem is not None else ''
            updated = entry.find('atom:updated', ns).text or ''
            summary_elem = entry.find('atom:summary', ns)
            summary = summary_elem.text if summary_elem is not None else ''
            entries.append({
                "title": title,
                "link": link,
                "updated": updated,
                "summary": summary
            })
        return entries
    except Exception as e:
        return [{"title": "Error fetching notes", "link": "", "updated": "", "summary": str(e)}]

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/notes')
def api_notes():
    notes = fetch_notes()
    return jsonify(notes)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
