/** @format */

// 每列放置数量（从左到右，游戏里上面一行的数字）
const HORIZONTAL_COUNT = [2, 4, 4, 2]
// 每行放置数量（从上到下，游戏里左侧一列的数字）
const VERTICAL_COUNT = [2, 2, 4, 4]
// 底板矩阵 0-不可放 1-可放 2-已放（绿色锁定
const BASE_PLATE = [
    // [1, 1, 1, 1, 1],
    [1, 1, 1, 1],
    [1, 1, 1, 1],
    [1, 1, 1, 1],
    [1, 1, 1, 1],
]
// 图形 0-空 1-实
/** 写成完整矩阵，如下所示
 * 1,1,0
 * 1,0,0
 * 1,0,0
 */
const SHAPES = [
    [
        [1, 1, 1],
        [1, 0, 0],
    ],
    [
        [1, 1, 1],
        [1, 0, 0],
    ],
    [
        [1, 1, 0],
        [0, 1, 1],
    ],
]
const new_base_plate = prepare_plate()
const new_shapes = prepare_shapes()

// #region 结果
const result = compute2(new_base_plate, new_shapes)
console.log("Result:  ")
print_plate(result)

function copy_plate(old_plate) {
    return old_plate.map((row) => row.slice())
}
// #region 预处理底板
/** 扫描 BASE_PLATE
 * 碰到2时，对应的HORIZONTAL_COUNT 和 VERTICAL_COUNT 减1，然后修改为0
 * @returns {string[][]} 返回预处理后的底板，用"-"表示不可放位置，""表示可放位置
 */
function prepare_plate() {
    const next_plate = copy_plate(BASE_PLATE)
    for (let r = 0; r < BASE_PLATE.length; r++) {
        for (let c = 0; c < BASE_PLATE[0].length; c++) {
            if (BASE_PLATE[r][c] === 2) {
                VERTICAL_COUNT[r]--
                HORIZONTAL_COUNT[c]--
                next_plate[r][c] = 0
            }
        }
    }
    const next_plate2 = next_plate.map((row) =>
        row.map((cell) => (cell === 0 ? "-" : "")),
    )
    return next_plate2
}
// #region 预处理图形
function prepare_shapes() {
    SHAPES.forEach((shape) => {
        const rows = shape.length
        const cols = shape[0].length
        if (rows === cols) {
            return
        } else if (rows < cols) {
            shape.push(
                ...Array.from({ length: cols - rows }, () =>
                    Array(cols).fill(0),
                ),
            )
        } else {
            shape.forEach((row) => {
                row.push(...Array.from({ length: rows - cols }, () => 0))
            })
        }
    })
    const new_shapes = SHAPES.map((shape, i) => {
        // 按 abcd替换shape里的1
        const label = String.fromCharCode(97 + i) // 97是'a'的ASCII码
        return shape.map((row) => row.map((cell) => (cell === 1 ? label : "")))
    })
    return new_shapes
}
// #region 图形顺时针旋转90度
function shape_rotate90(shape) {
    const rows = shape.length
    const cols = shape[0].length
    const new_shape = Array.from({ length: cols }, () => Array(rows).fill(0))
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            new_shape[c][rows - 1 - r] = shape[r][c]
        }
    }
    return new_shape
}
// #region 把图形放入底板
/**
 *
 * @param {string[][]} plate
 * @param {string[][]} shape
 * @param {number} x
 * @param {number} y
 * @return {void | string[][]} 返回放置后的新板子，放不下返回void
 */
function place_shape(plate, shape, x, y) {
    const plate_copy = copy_plate(plate)
    const shape_rows = shape.length
    const shape_cols = shape[0].length
    const plate_rows = plate.length
    const plate_cols = plate[0].length
    for (let r = 0; r < shape_rows; r++) {
        for (let c = 0; c < shape_cols; c++) {
            if (shape[r][c] !== "") {
                const plate_r = y + r
                const plate_c = x + c
                if (
                    plate_r >= plate_rows ||
                    plate_c >= plate_cols ||
                    plate_r < 0 ||
                    plate_c < 0 ||
                    Boolean(plate_copy.at(plate_r).at(plate_c))
                ) {
                    return // 放不下
                }
                plate_copy[plate_r][plate_c] = shape[r][c]
            }
        }
    }
    return plate_copy
}
// #region 打印底板
function print_plate(plate) {
    plate.forEach((row, y) => {
        const row2 = row.map((cell) => (cell === "" ? "-" : cell))
        console.log(`${y}:    ${row2.join(" ")}`)
    })
}
// #region 计算放置方案
/**
 *
 * @param {string[][]} plate
 * @param {string[][][]} shapes
 */
function compute2(plate, shapes) {
    if (!shapes.length) {
        throw new Error("没有图形可放置")
    }

    const try_plates = []
    const H = plate.length
    const W = plate[0].length

    // 放第一个图形
    for (let y = 0 - shapes[0].length; y < H; y++) {
        for (let x = 0 - shapes[0][0].length; x < W; x++) {
            // 尝试放置 shapes[0] 在 (x, y)
            // 如果可以放置，生成新板子，加入 try_plates
            const shape4 = [
                shapes[0],
                shape_rotate90(shapes[0]),
                shape_rotate90(shape_rotate90(shapes[0])),
                shape_rotate90(shape_rotate90(shape_rotate90(shapes[0]))),
            ]
            const trys4 = shape4.map((shape) => place_shape(plate, shape, x, y))
            for (const try_plate of trys4) {
                if (try_plate) {
                    try_plates.push(try_plate)
                }
            }
        }
    }
    // 放剩余图形
    let rest_shapes = shapes.slice(1)
    while (rest_shapes.length) {
        // 尝试放置每个图形
        const cur_shape = rest_shapes[0]
        const next_try_plates = []
        for (const try_plate of try_plates) {
            for (let y = 0 - cur_shape.length; y < H; y++) {
                for (let x = 0; x < W; x++) {
                    const shape4 = [
                        cur_shape,
                        shape_rotate90(cur_shape),
                        shape_rotate90(shape_rotate90(cur_shape)),
                        shape_rotate90(
                            shape_rotate90(shape_rotate90(cur_shape)),
                        ),
                    ]
                    const trys4 = shape4.map((shape) =>
                        place_shape(try_plate, shape, x, y),
                    )
                    for (const next_try_plate of trys4) {
                        if (next_try_plate) {
                            next_try_plates.push(next_try_plate)
                        }
                    }
                }
            }
        }
        if (!next_try_plates.length) {
            break // 无法继续放置，结束
        }
        try_plates.length = 0
        try_plates.push(...next_try_plates)
        rest_shapes = rest_shapes.slice(1)
    }
    // 检查结果中是否有满足 HORIZONTAL_COUNT 和 VERTICAL_COUNT 的
    const final_try_plates = []
    const VERTICAL_check = VERTICAL_COUNT.join("-")
    const HORIZONTAL_check = HORIZONTAL_COUNT.join("-")
    for (const try_plate of try_plates) {
        const row_counts = Array(try_plate.length).fill(0)
        const col_counts = Array(try_plate[0].length).fill(0)
        try_plate.forEach((row, y) => {
            row.forEach((col, x) => {
                if (col !== "" && col !== "-") {
                    row_counts[y]++
                    col_counts[x]++
                }
            })
        })
        let match = true
        const row_counts_str = row_counts.join("-")
        const col_counts_str = col_counts.join("-")

        if (row_counts_str !== VERTICAL_check) {
            match = false
        }
        if (col_counts_str !== HORIZONTAL_check) {
            match = false
        }
        if (match) {
            final_try_plates.push(try_plate)
        }
    }
    try_plates.length = 0
    try_plates.push(...final_try_plates)
    if (!try_plates.length) {
        throw new Error("无法找到满足约束条件的解")
    }
    // 返回第一个结果
    return try_plates[0]
}
