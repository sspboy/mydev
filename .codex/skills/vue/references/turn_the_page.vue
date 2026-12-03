<!--

    sikll添加 --- 翻页组件实例代码 参考片段 说明：

    1、页面需要引用 nav_pagination 组件
    2、翻页组件绑定数据:fandata 回调方法v-on:complete
    3、PAGEDATA 数据结构说明：
    // 查询组件配置
    List_conditions:reactive({
        "page":1,            // 当前页面
        "size":10,           // 显示数量
    }),
    4、翻页组件 回调方法 page_turning(data) 说明：
        data.page      当前页码
        data.page_size 每页显示数量
    5、翻页查询条件配置:每次翻页只需替换 page size即可

-->


<!-- 翻页 绑定数据:fandata 回调方法v-on:complete -->

<nav_pagination :fandata="PAGEDATA" v-on:complete="page_turning"/>


<script>

// 翻页组件 引用路径 
import nav_pagination from "@/components/nav_pagination.vue";

// 配置初始化列表请求配置
const PAGEDATA = reactive({
    
    // 查询组件配置
    List_conditions:reactive({
        "page":1,            // 当前页面
        "size":10,           // 显示数量
    }),
});

// 【翻页-组件 回调方法】========================================开始
const page_turning = (data)=>{

    navData.value.page = data.page;

    navData.value.size = data.page_size;

    loadData(navData.value)

}
// 【查询组件 回调方法】========================================结束


// 列表数据加载方法
const loadData = async(data,number_type='null') => {
    console.log('翻页加载方法')
}

// 翻页查询条件配置:每次翻页只需替换 page size即可
const navData=ref({
    "page":1,
    "size":10,
})

</script>
