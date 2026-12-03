<!--
    skill添加--右侧抽屉代码片段
    1、抽屉代码添加位置：<a-drawer> </a-drawer>
    2、抽屉开启、关闭的状态：open = false;这个状态放在PAGEDATA里面;
    3、开启关闭抽屉的方法：const afterOpenChange = (open) =>{};这个方法放在PAGEDATA里面;


-->


<!--模板代码片段-->
<a-drawer
    v-model:open="open"
    class="custom-class"
    root-class-name="root-class-name"
    :root-style="{ color: 'blue' }"
    style="color: red"
    title="Basic Drawer"
    placement="right"
    @after-open-change="afterOpenChange"
>
    <p>Some contents...</p>
    <p>Some contents...</p>
    <p>Some contents...</p>
</a-drawer>

<!--模板代码片段-->
<script>

// 抽屉开启、关闭的状态
const open = ref(false);

// 开启关闭抽屉的方法
const afterOpenChange = (open) => {
    PAGEDATA.open = !PAGEDATA.open;
    console.log('抽屉状态:', PAGEDATA.open);
};

</script>