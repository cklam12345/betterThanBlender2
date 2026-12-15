# COMMON / 01 — built with Sculta

A workshop robot made with [Sculta](https://github.com/wrong-nebula/sculta), the open-source Rust 3D modeling engine by **wrong-nebula and contributors**. Teal armor, machined joints, orange accents, a luminous visor, and 57 named parts.

![COMMON / 01 robot](output/robot.png)

## Support open source. Show the work.

We support tools that people can inspect, reproduce, question, and improve together. Sculta deserves attention: its MCP server built this robot from editable text and exported the model, studio previews, and technical drawing locally. Try it, [star the upstream project](https://github.com/wrong-nebula/sculta), report reproducible issues, and contribute improvements.

This repository is a working example and an independent endorsement, not an upstream affiliation. The repository name is playful; we have not benchmarked Sculta against Blender or established general superiority. Credit for the modeling engine belongs upstream.

## Open the result

- [3D model with materials (.glb)](output/robot.glb)
- [Four-view preview](output/robot-views.png)
- [Technical drawing (.svg)](output/robot.svg)
- [Mesh assembly (.stl)](output/robot.stl)
- [Editable Sculta source](robot.sculta)

The robot is 263 mm tall. The GLB preserves named parts and materials; the STL uses millimetres and carries no color. This is a static visual assembly, not a rigged character or a mechanically engineered robot. Intentional overlaps at armor and joints generate assembly lint warnings. Individual parts pass strict watertightness checks, but the assembly is not a fused, print-ready solid.

## Rebuild through MCP

Requires Node.js 18 or later.

```sh
npm ci
npm run build
npm run verify
```

The dependency is pinned to `sculta-3d@0.4.7`, which runs the Rust engine compiled to WebAssembly. `scripts/build.mjs` starts the actual Sculta stdio MCP server with access restricted to this repository, performs the MCP initialization handshake, discovers tools, and calls `eval` with `strict: true` followed by full-scene `export`. No Blender installation is needed.

To launch the same server from another MCP client, use this repository as its working directory:

```json
{
  "mcpServers": {
    "sculta": {
      "command": "node",
      "args": ["node_modules/sculta-3d/bin/sculta-mcp.mjs", "--root", "."]
    }
  }
}
```

## Evidence and limits

The initial local build returned 57 parts with `WT=ok`, `NM=0`, and `B=0` on every part. `output/validation.txt` includes all geometry results and overlap warnings. `output/mcp-tools.json` records the discovered tool schema; `output/mcp-transcript.json` records the calls and text responses (inline image data omitted). The verification script checks part results, exported GLB node count and materials, container integrity, and PNG headers. The isometric preview was also visually reviewed.

These checks establish a successful example, not a broad performance benchmark, animation support, or printability certification.

Sculta is licensed GPL-3.0-or-later according to the installed package. See its [source and license](https://github.com/wrong-nebula/sculta). No engine binaries or dependencies are vendored in this repository.
