import React, { useRef, useState, useEffect } from "react";
import { Stage, Layer, Image as KonvaImage } from "react-konva";

function App() {
  const stageRef = useRef();
  const lastDist = useRef(0);
  const lastCenter = useRef(null);

  const [userImage, setUserImage] = useState(null);
  const [frameImage, setFrameImage] = useState(null);

  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  // load frame
  useEffect(() => {
    const img = new window.Image();
    img.src = "/frame.png";
    img.onload = () => setFrameImage(img);
  }, []);

  // upload
  const handleUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = () => {
      const img = new window.Image();
      img.src = reader.result;
      img.onload = () => {
        setUserImage(img);
        setScale(1);
        setPosition({ x: 0, y: 0 });
      };
    };

    if (file) reader.readAsDataURL(file);
  };

  // ===== DESKTOP ZOOM (FOCUS KE MOUSE) =====
  const handleWheel = (e) => {
    e.evt.preventDefault();

    const stage = stageRef.current;
    const pointer = stage.getPointerPosition();

    const scaleBy = 1.05;
    const newScale =
      e.evt.deltaY > 0 ? scale / scaleBy : scale * scaleBy;

    // hitung posisi baru biar zoom ke titik kursor
    const mousePointTo = {
      x: (pointer.x - position.x) / scale,
      y: (pointer.y - position.y) / scale,
    };

    const newPos = {
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    };

    setScale(newScale);
    setPosition(newPos);
  };

  // ===== HELPER =====
  const getDistance = (p1, p2) => {
    return Math.sqrt(
      Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2)
    );
  };

  const getCenter = (p1, p2) => {
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2,
    };
  };

  // ===== MOBILE PINCH (FOCUS KE JARI) =====
  const handleTouchMove = (e) => {
    const touch1 = e.evt.touches[0];
    const touch2 = e.evt.touches[1];

    if (touch1 && touch2) {
      const p1 = { x: touch1.clientX, y: touch1.clientY };
      const p2 = { x: touch2.clientX, y: touch2.clientY };

      const dist = getDistance(p1, p2);
      const center = getCenter(p1, p2);

      if (!lastDist.current) {
        lastDist.current = dist;
        lastCenter.current = center;
        return;
      }

      const scaleBy = dist / lastDist.current;
      const newScale = scale * scaleBy;

      // fokus ke tengah jari
      const pointTo = {
        x: (center.x - position.x) / scale,
        y: (center.y - position.y) / scale,
      };

      const newPos = {
        x: center.x - pointTo.x * newScale,
        y: center.y - pointTo.y * newScale,
      };

      setScale(newScale);
      setPosition(newPos);

      lastDist.current = dist;
      lastCenter.current = center;
    }
  };

  const handleTouchEnd = () => {
    lastDist.current = 0;
    lastCenter.current = null;
  };

  // ===== DOWNLOAD =====
  const handleDownload = () => {
    const uri = stageRef.current.toDataURL({ pixelRatio: 3 });
    const link = document.createElement("a");
    link.download = "twibbon.png";
    link.href = uri;
    link.click();
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Twibbon React PRO</h2>

      <input type="file" accept="image/*" onChange={handleUpload} />
      <br /><br />

      <Stage
        width={400}
        height={400}
        ref={stageRef}
        onWheel={handleWheel}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          border: "1px solid #ccc",
          margin: "auto",
          touchAction: "none",
        }}
      >
        <Layer>
          {/* USER IMAGE */}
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

          {/* FRAME */}
          {frameImage && (
            <KonvaImage
              image={frameImage}
              x={0}
              y={0}
              width={400}
              height={400}
              listening={false}
            />
          )}
        </Layer>
      </Stage>

      <br />
      <p>Drag = geser | Scroll / Pinch = zoom bebas</p>

      <button onClick={handleDownload}>Download HD</button>
    </div>
  );
}

export default App;