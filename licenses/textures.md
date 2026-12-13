# 画面素材来源

试玩页本地加载以下五张贴图。前四张共 2,451,892 字节，由 Poly Haven 提供，依据其[素材许可](https://polyhaven.com/license)，授权为 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。第五张由本项目生成。运行时无需第三方服务器。

| 文件 | 来源与处理 | 字节 |
|---|---|---:|
| `limestone.webp` | [Worn Rock Natural 01](https://polyhaven.com/a/worn_rock_natural_01)，1K 漫反射贴图，降低饱和度后转换为 WebP | 191,596 |
| `limestone-surface.webp` | 同上，1K OpenGL 法线的 X/Y 写入红/绿通道，1K 粗糙度写入蓝通道，使用无损 WebP | 1,623,838 |
| `grass.webp` | [Grass Ground](https://polyhaven.com/a/grass_ground)，1K 漫反射贴图转换为 WebP | 231,836 |
| `dry.webp` | [Withered Grass](https://polyhaven.com/a/withered_grass)，1K 漫反射贴图转换为 WebP | 404,622 |
| `canopy.png` | 本项目原创。四种阔叶树从四个仰角观察时的朝向、遮蔽和覆盖范围 | 724,761 |

树冠图集由[生成脚本](../../../scripts/bake-canopy.mjs)计算。在 `draw` 目录执行 `node scripts/bake-canopy.mjs` 即可重建。红、绿通道记录表面朝向，蓝通道记录局部遮蔽和叶簇明度，透明度记录覆盖范围。远山、树木分布和草叶由代码生成。天空和朽蚀效果沿用已有纹理和 Three.js（MIT）着色节点。

石面方向沿用 Three.js 的[切线框架算法](https://github.com/mrdoob/three.js/blob/dev/src/nodes/accessors/TangentUtils.js)（[MIT 许可](https://github.com/mrdoob/three.js/blob/dev/LICENSE)）；在本项目里使用每个石面的投影坐标，而不是固定的模型贴图坐标。
