import { useGLTF } from "@react-three/drei";
import { GltfModel } from "./GltfModel";
import { Interactive } from "./Interactive";
import { useSceneStore } from "../store/useSceneStore";

/**
 * L字デスク一式の基準点(部屋のどこに配置するか)。
 * CameraRig.tsx の desk ビューのターゲットもこの値を踏まえて設定しています。
 *
 * 座標系について:
 *  このコンポーネントは <group rotation={[0, Math.PI, 0]}> でラップしています。
 *  そのため、内側の各オブジェクトは「deskCorner.glb を回転させていない状態」の
 *  ローカル座標(モデル本来の座標)そのままで配置できます。
 *
 * 配置の数値そのものは src/store/useSceneStore.ts の DEFAULT_DESK_LAYOUT に
 * まとまっています。画面右上の「🛠 配置調整」から実際に動かしながら微調整し、
 * 「コードをコピー」ボタンでこのファイルに貼り戻せる値を取得できます。
 */
export const DESK_POSITION: [number, number, number] = [1.7, 0, -2.98];
const DESK_ROTATION: [number, number, number] = [0, Math.PI, 0];

export function Desk() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const goToDesk = useSceneStore((s) => s.goToDesk);
  const openPanel = useSceneStore((s) => s.openPanel);
  const deskScale = useSceneStore((s) => s.deskScale);
  const layout = useSceneStore((s) => s.deskLayout);

  // 部屋全体を見ている間は、デスク/椅子クリックでズームインさせる
  const handleFurnitureClick = () => {
    if (viewMode === "overview") goToDesk();
  };

  // デスク上のオブジェクトは、ズーム後のみ情報パネルを開く
  const handleObjectClick = (id: "about" | "skills" | "works" | "contact") => {
    if (viewMode === "overview") {
      goToDesk();
      return;
    }
    openPanel(id);
  };

  return (
    <group position={DESK_POSITION} rotation={DESK_ROTATION} scale={deskScale}>
      {/* --- L字デスク本体 --- */}
      <group onClick={handleFurnitureClick}>
        <GltfModel
          path="/models/deskCorner.glb"
          position={layout.desk.position}
          rotation={layout.desk.rotation}
          scale={layout.desk.scale}
        />
      </group>

      {/* --- 椅子 --- */}
      <group onClick={handleFurnitureClick}>
        <GltfModel
          path="/models/Office Chair.glb"
          position={layout.chair.position}
          rotation={layout.chair.rotation}
          scale={layout.chair.scale}
          recolor={{ carpet: "#f1845c" }}
        />
      </group>

      {/* --- PCモニター -> Works --- */}
      <Interactive
        id="works"
        position={layout.screen.position}
        ringRadius={0.28}
        onSelect={() => handleObjectClick("works")}
      >
        <GltfModel
          path="/models/Monitor.glb"
          rotation={layout.screen.rotation}
          scale={layout.screen.scale}
          nightGlow={{
            materialNames: ["Mat"],
            color: "#e6aa56",
            intensity: 1.6,
            emissiveMapPath: "/models/Monitor_screen_mask.png",
          }}
        />
      </Interactive>

      {/* --- キーボード(装飾。クリック不可) --- */}
      <GltfModel
        path="/models/Keyboard.glb"
        position={layout.keyboard.position}
        rotation={layout.keyboard.rotation}
        scale={layout.keyboard.scale}
      />

      {/* --- マウス(装飾。クリック不可) --- */}
      <GltfModel
        path="/models/mouse.glb"
        position={layout.mouse.position}
        rotation={layout.mouse.rotation}
        scale={layout.mouse.scale}
      />

      {/* --- 書類の束 -> About Me --- */}
      <Interactive id="about" position={layout.paper.position} ringRadius={0.16} onSelect={() => handleObjectClick("about")}>
        <GltfModel path="/models/Small_Stack_of_Paper.glb" rotation={layout.paper.rotation} scale={layout.paper.scale} />
      </Interactive>

      {/* --- ノートPC -> Skills --- */}
      <Interactive
        id="skills"
        position={layout.laptop.position}
        ringRadius={0.22}
        onSelect={() => handleObjectClick("skills")}
      >
        <GltfModel
          path="/models/notePC.glb"
          rotation={layout.laptop.rotation}
          scale={layout.laptop.scale}
          nightGlow={{ materialNames: ["04___Default"], color: "#e6aa56", intensity: 1.6 }}
        />
      </Interactive>

      {/* --- スマホ -> GitHub/SNS/Contact --- */}
      <Interactive id="contact" position={layout.phone.position} ringRadius={0.13} onSelect={() => handleObjectClick("contact")}>
        <GltfModel
          path="/models/Cell phone white.glb"
          rotation={layout.phone.rotation}
          scale={layout.phone.scale}
          receiveShadow={false}
          nightGlow={{
            materialNames: ["Mat"],
            color: "#e6aa56",
            intensity: 1.6,
            emissiveMapPath: "/models/Cell_phone_white_screen_mask.png",
          }}
        />
      </Interactive>
    </group>
  );
}

// 事前読み込み(初回のオーバービュー→デスクへのズーム時にカクつかないように)
useGLTF.preload("/models/deskCorner.glb");
useGLTF.preload("/models/chairDesk.glb");
useGLTF.preload("/models/computerScreen.glb");
useGLTF.preload("/models/computerKeyboard.glb");
useGLTF.preload("/models/computerMouse.glb");
useGLTF.preload("/models/Small_Stack_of_Paper.glb");
useGLTF.preload("/models/laptop.glb");
useGLTF.preload("/models/Phone.glb");
