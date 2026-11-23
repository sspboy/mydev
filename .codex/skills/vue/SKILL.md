---
name: create-view
description: 新建视图文件

---
## 标准调用格式
请引导用户按照以下格式提供参数，或从用户的自然语言中提取：

```text
--<command> 
```
**⚠️ 强制规则**：如果用户没有提供上述任意一个参数，**绝对不要**尝试猜测或使用默认值，必须立即停止执行，并向用户提问：“请补充缺失的 [参数名] 参数。”




---

## 创建视图

当 <command> 为 '新建视图' 时：

读取 --name <文件名称> --file <创建路径>

**⚠️ 强制规则**：如果用户没有提供上述任意一个参数，**绝对不要**尝试猜测或使用默认值，必须立即停止执行，并向用户提问：“请补充缺失的 [参数名] 参数。”
**⚠️ 强制规则**：如果没有找到指定的创建路径，**绝对不要**尝试猜测或使用默认值，必须立即停止执行，并向用户提问：“提交正确的文件创建路径。”

1. 从用户输入中提取 `--name` 和 `--file`；不要猜测缺失参数。
2. 确认 `--file` 是已存在的目录；不存在时停止，并按上面的提示提问。
3. 在项目根目录执行：

   ```sh
   node .codex/skills/vue/scripts/create-view.mjs --name <文件名称> --file <创建路径>
   ```

4. 脚本会读取 `.codex/skills/vue/references/new_view_code.md`，并把内容写入 `<创建路径>/<文件名称>.vue`。
5. 如需覆盖已存在的文件，显式加 `--force`；默认拒绝覆盖。
6. 将脚本输出的目标路径告诉用户。脚本报错时按错误提示处理，不要手写或改写模板内容。

## 脚本职责

- 校验必填参数和创建路径。
- 自动补全 `.vue` 扩展名。
- 拒绝路径穿越和非法文件名。
- 默认拒绝覆盖已有文件。
- 使用 UTF-8 写入，内容与模板保持一致。


## 写入布局
当 <command> 为 '添加布局' 时：
- 读取 --name <文件路径> --type <布局类型>
- `<布局类型>` 可选范围：'上中下'、'左+上中下', '左中右'、'左右', 不在这个范围内容的值不执行；

- 根据 --type 执行对应的命令：

- 上中下：生成纵向三栏布局，参考代码片段写入`<文件路径>`vue文件的a-layout-content标签中；
```vue
   <div class="flex-shrink-0 p-4 border-b border-gray-200 bg-white"></div>
   <div class="flex-1 overflow-y-auto bg-gray-50 p-4"></div>
   <div class="flex-shrink-0 h-[64px] pt-5 pl-4 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]"></div>

- 左+上中下：参考代码片段写入`<文件路径&文件名称>`vue文件的a-layout-content标签中；
```vue
   <div class="absolute inset-y-0 left-0" style="width: 300px;"></div>
   <div class="absolute inset-y-0 right-0" style="width: calc(100% - 300px);">
      <div class="flex-shrink-0 p-4 border-b border-gray-200 bg-white"></div>
      <div class="flex-1 overflow-y-auto bg-gray-50 p-4"></div>
      <div class="flex-shrink-0 h-[64px] pt-5 pl-4 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]"></div>
   </div>

- 左中右：参考代码片段写入`<文件路径&文件名称>`vue文件的a-layout-content标签中；
```vue
    <div class="flex-1 flex overflow-hidden bg-gray-50">
      <!-- 左侧固定宽度区域 -->
      <div class="w-[250px] flex-shrink-0 overflow-y-auto bg-white border-r border-gray-200 p-4">
        左侧菜单/导航
      </div>

      <!-- 中间自适应区域 -->
      <div class="flex-1 overflow-y-auto p-4">
        中间主要内容
      </div>

      <!-- 右侧固定宽度区域 -->
      <div class="w-[300px] flex-shrink-0 overflow-y-auto bg-white border-l border-gray-200 p-4">
        右侧详情/辅助信息
      </div>

    </div>

- 左右：参考代码片段写入`<文件路径&文件名称>`vue文件的a-layout-content标签中；
```vue
    <div class="flex-1 flex overflow-hidden bg-gray-50">
      
      <!-- 左侧固定宽度区域 -->
      <div class="w-[250px] flex-shrink-0 overflow-y-auto bg-white border-r border-gray-200 p-4">
        左侧菜单/导航
      </div>

      <!-- 右侧自适应区域 -->
      <div class="flex-1 overflow-y-auto p-4">
        右侧主要内容
      </div>

    </div>

    <!-- 底部区域 (可选) -->
    <div class="flex-shrink-0 h-[64px] pt-5 pl-4 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]">
      底部 Footer
    </div>


## 右侧画布
当 <command> 为 '右侧画布' 时：
- 读取 --name <文件路径> 
- 参考代码片段写入`<文件路径>`vue文件的a-layout-content标签后面；
```vue
    <a-layout-sider 
      :width="PAGEDATA.collopenwidth"
      :collapsed-width="PAGEDATA.collclosdwidth"
      v-model:collapsed="PAGEDATA.collapsed" 
      :trigger="null" collapsible>
    </a-layout-sider >
在当前页面中的PAGEDATA对象中添加变量，与容器绑定值对应：
    collapsed:true,       // 右侧日志容器
    collopenwidth:500,    // 右侧日志容器展开时候的宽度
    collclosdwidth:0,     // 右侧日志容器收起时候的宽度
    collbutton:10,        // 底部按钮距离
在当前页面中的PAGEDATA对象中添加画布开启、收起方法：
    // 开启抽屉查看历史记录
    changelogo:()=>{
      if(PAGEDATA.collapsed){ // 开启
        PAGEDATA.collapsed = !PAGEDATA.collapsed;
      }else{// 关闭状态
        PAGEDATA.collapsed = !PAGEDATA.collapsed;
      }
    },
在当前模板footer中添加调用按钮：
<a-button type="" @click="PAGEDATA.changelogo">查看右侧画布</a-button>


## 查询片段
当 <command> 为 '查询条件' 时：

1、表单form代码片段
  - 当用户需要表格、列表时，请读取并参考 `references/form-template.vue` 的内容。
  - 根据用户的具体字段需求，修改模板中的 `columns` 和 `dataSource`。
2、表单fromdata代码片段
3、提交、取消、清除数据方法绑定
4、添加位置固定为顶部布局的容器中


## 列表片段
当 <command> 为 '列表' 时：
1、列表类型：单列列表
2、列表类型：多列列表
3、列表类型：表格列表
4、列表类型：下拉加载

## 添加组件
当 <command> 为 '组件' 时：
输入目标文件路径以及文件名称，添加组件名称；
将组件应用到指定的目标文件中，添加调用组件方法，传输给组件的数据格式。

## 联调接口
当 <command> 为 '接口' 时：




