import React, { useRef, useState } from "react";
import { Stage, Layer, Image as KonvaImage } from "react-konva";

function App() {
  const stageRef = useRef();

  const [userImage, setUserImage] = useState(null);
  const [frameImage, setFrameImage] = useState(null);

  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  // load frame saat awal
  React.useEffect(() => {
    const img = new window.Image();
    img.src = "/frame.png";
    img.onload = () => setFrameImage(img);
  }, []);

  // upload gambar user
  const handleUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = () => {
      const img = new window.Image();
      img.src = reader.result;
      img.onload = () => {
        setUserImage(img);
      };
    };

    if (file) reader.readAsDataURL(file);
  };

  // zoom pakai scroll
  const handleWheel = (e) => {
    e.evt.preventDefault();
    const scaleBy = 1.05;
    const newScale = e.evt.deltaY > 0 ? scale / scaleBy : scale * scaleBy;
    setScale(newScale);
  };

  // download
  const handleDownload = () => {
    const uri = stageRef.current.toDataURL({ pixelRatio: 3 });
    const link = document.createElement("a");
    link.download = "twibbon.png";
    link.href = uri;
    link.click();
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Twibonais</h2>

      <input type="file" accept="image/*" onChange={handleUpload} />
      <br /><br />

      <Stage
        width={400}
        height={400}
        ref={stageRef}
        onWheel={handleWheel}
        style={{ border: "1px solid #ccc", margin: "auto" }}
      >
        <Layer>
          {/* Foto user */}
          {userImage && (
            <KonvaImage
              image={userImage}
              x={position.x}
              y={position.y}
              draggable
              scaleX={scale}
              scaleY={scale}
              onDragEnd={(e) => {
                setPosition({
                  x: e.target.x(),
                  y: e.target.y(),
                });
              }}
            />
          )}

          {/* Frame */}
          {frameImage && (
            <KonvaImage
              image={frameImage}
              x={0}
              y={0}
              width={400}
              height={400}
              listening={false} // biar tidak ke-drag
            />
          )}
        </Layer>
      </Stage>

      <br />
      <p>Drag untuk geser | Scroll untuk zoom</p>

      <button onClick={handleDownload}>Donlot Cuy</button>
      <div>Created by Hasbi R</div>
    </div>
  );
}

export default App;