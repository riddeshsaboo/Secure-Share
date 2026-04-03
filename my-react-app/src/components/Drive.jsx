import React, { useEffect, useState } from "react";

export default function Drive() {
  const [files, setFiles] = useState([]);

  useEffect(() => {
    const fetchFiles = async () => {
      const token = localStorage.getItem("token");

      try {
        const res = await fetch("http://localhost:5000/api/myfiles", {
          headers: {
            Authorization: token,
          },
        });

        const data = await res.json();
        setFiles(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchFiles();
  }, []);

  return (
    <div className="p-5">
      <h2 className="text-xl font-bold mb-4">📁 My Files</h2>

      {files.length === 0 ? (
        <p>No files uploaded</p>
      ) : (
        files.map((file) => (
          <div key={file.id} className="border p-3 mb-3 rounded">
            <p><strong>{file.original_filename}</strong></p>
            <p>Downloads: {file.download_count}</p>

            <a
              href={`http://localhost:5000/f/${file.short_code}`}
              target="_blank"
              rel="noreferrer"
              className="text-blue-500"
            >
              Open File
            </a>

            <br />

            <button
              onClick={() =>
                navigator.clipboard.writeText(
                  `http://localhost:5000/f/${file.short_code}`
                )
              }
              className="mt-2 bg-green-500 text-white px-2 py-1 rounded"
            >
              Copy Link
            </button>
          </div>
        ))
      )}
    </div>
  );
}