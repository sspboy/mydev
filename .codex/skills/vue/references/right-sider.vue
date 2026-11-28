<!--右侧容器 显示 上传素材日志 开始-->
<a-layout-sider 
  :width="LOG.collopenwidth"
  :collapsed-width="LOG.collclosdwidth"
  v-model:collapsed="LOG.collapsed"
  style="border-left: 1px #f2f2f2 solid;"
  :trigger="null" collapsible>

  <div class="w-[500px] flex flex-col h-screen overflow-hidden ">

    <!-- 新增：顶部标题容器 -->
    <header class="h-15 flex items-center justify-between px-4 pt-4 border-b border-gray-200 bg-white shrink-0">

      <h2 class="text-lg font-semibold text-gray-800">操作日志</h2>
      <!-- 可以在这里放一些操作图标，比如关闭按钮 -->
      <a-button type="text" shape="circle" icon="关闭" @click="LOG.changelogo"/>

    </header>


    <!-- 上半部分：自由高度，占据剩余所有空间，内容超出时内部滚动 -->
    <main class="flex-1 overflow-y-auto bg-gray-50">
      
      <div class="bg-white rounded shadow h-full">

        <!--列表数据 为空 loading加载-->

        <!--列表数据 不为空-->
        <a-list
            item-layout="horizontal" 
            :data-source="LOG.listdata"
            :loading="LOG.load_status"
            class="h-full"
          >
          <template #renderItem="{ item }">
            <a-list-item>

            </a-list-item>
          </template>
        </a-list>

      </div>
    </main>

    <!-- 下半部分：固定高度（例如底部操作栏） -->
    <footer class="h-21 flex border-t border-gray-100 items-center justify-center shrink-0">
      <a-space>
        <a-button type="dashed">加载更多</a-button>
        <a-button type="dashed" @click="LOG.changelogo">取消</a-button>
      </a-space>
    </footer>
  </div>
</a-layout-sider>
<!--右侧容器 显示 上传素材日志 结束-->

<!--添加 调用方法-->
const LOG = reactive({
  listdata:undefined, // 数据列表 // [] 列表为空
  load_status:true,
  collapsed:true,      // 右侧日志容器
  collopenwidth:500,    // 右侧日志容器展开时候的宽度
  collclosdwidth:0,     // 右侧日志容器收起时候的宽度
  collbutton:10,        // 底部按钮距离
  // 切换右侧组件
  changelogo:()=>{
    // PAGEDATA.open=true;
    // console.log('开启抽屉，查看历史记录')
    if(LOG.collapsed){ // 开启日志容器状态
      LOG.collapsed = !LOG.collapsed;
    }else{// 关闭状态
      LOG.collapsed = !LOG.collapsed;
    }
  },

})